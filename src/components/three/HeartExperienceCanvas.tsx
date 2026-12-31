import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import gsap from 'gsap';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { FLOOR_HEIGHT, TOTAL_FLOORS } from '../../data/memories';
import type { DoorPhase, MemoryItem, MemoryRoom, SceneStage } from '../../types';
import { OpeningHeartScene } from './OpeningHeartScene';
import { JourneyTunnelScene } from './JourneyTunnelScene';
import { HallwayScene } from './HallwayScene';
import { MemoryRoomScene } from './MemoryRoomScene';

/**
 * Natural 360° swipe-to-turn controller for inside Memory Rooms.
 * Works smoothly on mobile touch (1-finger swipe + 2-finger pinch zoom)
 * and desktop mouse (drag + wheel zoom) with silky inertia.
 */
function RoomSwipeControls({
  activeRoom,
  enabled,
  isMobile,
  focusMemoryPos,
  turnSignal,
}: {
  activeRoom: MemoryRoom;
  enabled: boolean;
  isMobile: boolean;
  focusMemoryPos: THREE.Vector3 | null;
  turnSignal: { dir: -1 | 1; seq: number } | null;
}) {
  const { camera, gl } = useThree();
  const isLarge = activeRoom.memories.length > 5;
  const isGold = Boolean(activeRoom.isGrandGolden);
  const tierCount = activeRoom.memories.length > 20 ? 3 : activeRoom.memories.length > 12 ? 2 : 1;

  // Center eye height matched to the circular frame tiers so all memories are easy to see
  const baseEyeY = isGold
    ? isLarge
      ? 6.2
      : 4.0
    : tierCount === 3
      ? 5.0
      : tierCount === 2
        ? 3.9
        : 3.0;
  const centerZ = isLarge ? -0.5 : 3.2;

  const targetYaw = useRef(0);
  const targetPitch = useRef(0);
  const currentYaw = useRef(0);
  const currentPitch = useRef(0);
  const velYaw = useRef(0);
  const velPitch = useRef(0);
  const baseFov = isMobile ? 64 : 52;
  const targetFov = useRef(baseFov);

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const lastPinchDist = useRef<number | null>(null);
  const dragging = useRef(false);

  // Place camera cleanly inside the room center when entering or switching rooms
  useEffect(() => {
    targetYaw.current = 0;
    targetPitch.current = 0;
    currentYaw.current = 0;
    currentPitch.current = 0;
    velYaw.current = 0;
    velPitch.current = 0;
    targetFov.current = baseFov;

    camera.position.set(0, baseEyeY, centerZ);
    camera.rotation.order = 'YXZ';
    camera.rotation.set(0, 0, 0);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = baseFov;
      camera.updateProjectionMatrix();
    }
  }, [activeRoom.id, baseEyeY, centerZ, baseFov, camera]);

  // Turn camera smoothly when user taps on-screen Turn Left / Turn Right arrows
  useEffect(() => {
    if (!turnSignal) return;
    // dir = -1 turns view left (+yaw), dir = +1 turns view right (-yaw)
    targetYaw.current += -turnSignal.dir * (Math.PI / 3);
    velYaw.current = 0;
  }, [turnSignal]);

  // Smoothly face a tapped memory frame
  useEffect(() => {
    if (!focusMemoryPos) return;
    const dx = focusMemoryPos.x - camera.position.x;
    const dy = focusMemoryPos.y - camera.position.y;
    const dz = focusMemoryPos.z - camera.position.z;
    const horiz = Math.hypot(dx, dz);
    if (horiz < 0.01) return;
    const desiredYaw = Math.atan2(-dx, -dz);
    const desiredPitch = THREE.MathUtils.clamp(Math.atan2(dy, horiz), -0.58, 0.65);

    // Take shortest angular path around the 360° circle
    let diff = desiredYaw - targetYaw.current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    targetYaw.current += diff;
    targetPitch.current = desiredPitch;
    velYaw.current = 0;
    velPitch.current = 0;
  }, [focusMemoryPos, camera]);

  // Touch & mouse listeners directly on the WebGL canvas
  useEffect(() => {
    if (!enabled) return;
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.current.size === 1) {
        dragging.current = true;
        velYaw.current = 0;
        velPitch.current = 0;
        lastPinchDist.current = null;
      } else if (pointers.current.size === 2) {
        dragging.current = false;
        const pts = Array.from(pointers.current.values());
        lastPinchDist.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const prev = pointers.current.get(e.pointerId);
      if (!prev) return;
      const cur = { x: e.clientX, y: e.clientY };
      pointers.current.set(e.pointerId, cur);

      if (pointers.current.size === 1 && dragging.current) {
        const dx = cur.x - prev.x;
        const dy = cur.y - prev.y;
        const sens = isMobile ? 0.0068 : 0.0046;
        // Dragging right pulls the world right (camera turns left: +yaw)
        targetYaw.current += dx * sens;
        targetPitch.current = THREE.MathUtils.clamp(
          targetPitch.current + dy * sens * 0.85,
          -0.62,
          0.68
        );
        velYaw.current = dx * sens * 0.85;
        velPitch.current = dy * sens * 0.65;
      } else if (pointers.current.size === 2) {
        const pts = Array.from(pointers.current.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinchDist.current !== null) {
          const delta = lastPinchDist.current - dist;
          targetFov.current = THREE.MathUtils.clamp(targetFov.current + delta * 0.14, 34, 80);
        }
        lastPinchDist.current = dist;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      pointers.current.delete(e.pointerId);
      if (pointers.current.size < 2) lastPinchDist.current = null;
      if (pointers.current.size === 0) dragging.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetFov.current = THREE.MathUtils.clamp(targetFov.current + e.deltaY * 0.035, 34, 80);
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      pointers.current.clear();
      dragging.current = false;
    };
  }, [enabled, gl, isMobile]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // Apply gentle flick momentum after releasing swipe
    if (!dragging.current) {
      targetYaw.current += velYaw.current * (dt * 60) * 0.28;
      targetPitch.current = THREE.MathUtils.clamp(
        targetPitch.current + velPitch.current * (dt * 60) * 0.22,
        -0.62,
        0.68
      );
      const decay = Math.pow(0.88, dt * 60);
      velYaw.current *= decay;
      velPitch.current *= decay;
      if (Math.abs(velYaw.current) < 0.0001) velYaw.current = 0;
      if (Math.abs(velPitch.current) < 0.0001) velPitch.current = 0;
    }

    const smooth = 1 - Math.exp(-10 * dt);
    currentYaw.current = THREE.MathUtils.lerp(currentYaw.current, targetYaw.current, smooth);
    currentPitch.current = THREE.MathUtils.lerp(currentPitch.current, targetPitch.current, smooth);

    camera.position.set(0, baseEyeY, centerZ);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = currentYaw.current;
    camera.rotation.x = currentPitch.current;
    camera.rotation.z = 0;

    if (camera instanceof THREE.PerspectiveCamera) {
      const nextFov = THREE.MathUtils.lerp(camera.fov, targetFov.current, smooth);
      if (Math.abs(nextFov - camera.fov) > 0.02) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}

interface CameraRigProps {
  stage: SceneStage;
  currentFloor: number;
  activeRoom: MemoryRoom | null;
  openingDoorRoom: MemoryRoom | null;
  doorPhase: DoorPhase;
  focusMemoryPos: THREE.Vector3 | null;
  journeyProgress: number;
  controlsEnabled: boolean;
  isMobile: boolean;
}

function CameraRig({
  stage,
  currentFloor,
  activeRoom,
  openingDoorRoom,
  doorPhase,
  focusMemoryPos,
  journeyProgress,
  controlsEnabled,
  isMobile,
}: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    const controls = controlsRef.current;
    gsap.killTweensOf(camera.position);
    if (controls) gsap.killTweensOf(controls.target);

    if (stage === 'opening') {
      const z = isMobile ? 10.6 : 8.2;
      const y = isMobile ? 0.05 : 0.35;
      camera.position.set(0, y, z);
      camera.lookAt(0, isMobile ? -0.35 : 0.25, 0);
      if (controls) {
        controls.target.set(0, isMobile ? -0.35 : 0.25, 0);
        controls.update();
      }
    } else if (stage === 'journey') {
      camera.position.set(0, 0, isMobile ? 8.2 : 7.2);
      camera.lookAt(0, 0, -25);
    } else if (stage === 'hallway' && !openingDoorRoom) {
      const floorY = (currentFloor - 1) * FLOOR_HEIGHT;
      const isTopGold = currentFloor === TOTAL_FLOORS;
      // Pull back slightly on narrow portrait phones so doors & Golden Letter Box frame cleanly
      const camZ = isTopGold ? (isMobile ? 14.8 : 11.4) : isMobile ? 12.8 : 8.6;
      const camY = floorY + (isTopGold ? 4.4 : 3.2);
      const lookY = floorY + (isTopGold ? 5.0 : 3.0);
      const lookZ = isTopGold ? -13.5 : -11.5;

      gsap.to(camera.position, {
        x: 0,
        y: camY,
        z: camZ,
        duration: 1.55,
        ease: 'power3.inOut',
      });
      if (controls) {
        gsap.to(controls.target, {
          x: 0,
          y: lookY,
          z: lookZ,
          duration: 1.55,
          ease: 'power3.inOut',
          onUpdate: () => controls.update(),
        });
      } else {
        camera.lookAt(0, lookY, lookZ);
      }
    }
  }, [stage, currentFloor, activeRoom, openingDoorRoom, camera, isMobile]);

  // 3-Beat Cinematic Door Entry:
  //  1) 'approach' — glide straight up close to the closed door
  //  2) 'opening'  — pause close while both doors physically swing wide open
  //  3) 'entering' — walk smoothly forward straight through the open doorway!
  useEffect(() => {
    if (!openingDoorRoom || !doorPhase) return;
    const controls = controlsRef.current;
    const [dx, dy, dz] = openingDoorRoom.doorPosition;
    const rotY = openingDoorRoom.doorRotationY;
    const nx = Math.sin(rotY);
    const nz = Math.cos(rotY);
    const isGold = Boolean(openingDoorRoom.isGrandGolden);
    const eyeY = dy + (isGold ? 4.4 : 2.35);

    gsap.killTweensOf(camera.position);
    if (controls) gsap.killTweensOf(controls.target);

    if (doorPhase === 'approach') {
      const stopDist = isGold ? 8.2 : 4.8;
      gsap.to(camera.position, {
        x: dx + nx * stopDist,
        y: eyeY,
        z: dz + nz * stopDist,
        duration: 1.1,
        ease: 'power3.inOut',
      });
      if (controls) {
        gsap.to(controls.target, {
          x: dx,
          y: eyeY,
          z: dz,
          duration: 1.05,
          ease: 'power3.inOut',
          onUpdate: () => controls.update(),
        });
      }
    } else if (doorPhase === 'opening') {
      // Gentle dramatic hold close to the door while it swings wide open
      const holdDist = isGold ? 7.2 : 4.1;
      gsap.to(camera.position, {
        x: dx + nx * holdDist,
        y: eyeY,
        z: dz + nz * holdDist,
        duration: 1.15,
        ease: 'power1.out',
      });
    } else if (doorPhase === 'entering') {
      // Step smoothly forward right through the open doorway!
      const throughDist = isGold ? -2.2 : -1.4;
      gsap.to(camera.position, {
        x: dx + nx * throughDist,
        y: eyeY,
        z: dz + nz * throughDist,
        duration: 0.9,
        ease: 'power2.in',
      });
      if (controls) {
        gsap.to(controls.target, {
          x: dx - nx * 5.0,
          y: eyeY,
          z: dz - nz * 5.0,
          duration: 0.85,
          ease: 'power2.in',
          onUpdate: () => controls.update(),
        });
      }
    }
  }, [openingDoorRoom, doorPhase, camera]);

  // Subtle drift toward a clicked memory frame
  useEffect(() => {
    if (!focusMemoryPos || stage !== 'room') return;
    const controls = controlsRef.current;
    if (!controls) return;
    gsap.to(controls.target, {
      x: focusMemoryPos.x,
      y: focusMemoryPos.y,
      z: focusMemoryPos.z,
      duration: 0.85,
      ease: 'power2.out',
      onUpdate: () => controls.update(),
    });
  }, [focusMemoryPos, stage]);

  // Journey vortex plunge
  useEffect(() => {
    if (stage !== 'journey') return;
    camera.position.z = THREE.MathUtils.lerp(6.4, -18, journeyProgress);
    camera.position.x = Math.sin(journeyProgress * Math.PI * 2) * 0.35;
    camera.position.y = Math.cos(journeyProgress * Math.PI * 2) * 0.22;
    camera.lookAt(0, 0, -48);
  }, [stage, journeyProgress, camera]);

  if (stage === 'room') return null;

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={controlsEnabled && stage === 'hallway' && !openingDoorRoom}
      enableZoom={stage === 'hallway'}
      enablePan={false}
      enableDamping
      dampingFactor={0.05}
      rotateSpeed={isMobile ? 0.65 : 0.75}
      touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }}
      minDistance={6.0}
      maxDistance={28.0}
      minPolarAngle={Math.PI * 0.22}
      maxPolarAngle={Math.PI * 0.62}
      minAzimuthAngle={-1.45}
      maxAzimuthAngle={1.45}
    />
  );
}

interface HeartExperienceCanvasProps {
  stage: SceneStage;
  currentFloor: number;
  revealOpening: boolean;
  igniteProgress: number;
  journeyProgress: number;
  activeRoom: MemoryRoom | null;
  openingDoorRoom: MemoryRoom | null;
  doorPhase: DoorPhase;
  focusMemoryPos: THREE.Vector3 | null;
  roomTurnSignal: { dir: -1 | 1; seq: number } | null;
  controlsEnabled: boolean;
  isMobile: boolean;
  onHoverDoor: (room: MemoryRoom | null) => void;
  onSelectDoor: (room: MemoryRoom) => void;
  onOpenLetterBox: () => void;
  onHoverLetterBox: (hovered: boolean) => void;
  onSelectMemory: (memory: MemoryItem, worldPos: THREE.Vector3) => void;
  onHoverMemory: (memory: MemoryItem | null) => void;
  onContextLost: () => void;
}

export function HeartExperienceCanvas({
  stage,
  currentFloor,
  revealOpening,
  igniteProgress,
  journeyProgress,
  activeRoom,
  openingDoorRoom,
  doorPhase,
  focusMemoryPos,
  roomTurnSignal,
  controlsEnabled,
  isMobile,
  onHoverDoor,
  onSelectDoor,
  onOpenLetterBox,
  onHoverLetterBox,
  onSelectMemory,
  onHoverMemory,
  onContextLost,
}: HeartExperienceCanvasProps) {
  return (
    <Canvas
      shadows={!isMobile}
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      camera={{ fov: isMobile ? 58 : 48, near: 0.1, far: 180, position: [0, 0.35, 8.2] }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          onContextLost();
        });
      }}
      className="canvas-root"
    >
      {/* Procedural Studio Reflections */}
      <Environment resolution={128} frames={1} environmentIntensity={0.85}>
        <Lightformer form="ring" intensity={2.6} position={[0, 10, 2]} rotation={[Math.PI / 2, 0, 0]} scale={16} color="#ffe3c8" />
        <Lightformer form="rect" intensity={2.0} position={[-10, 4, 4]} rotation={[0, Math.PI / 3, 0]} scale={[10, 8, 1]} color="#ff9cb8" />
        <Lightformer form="rect" intensity={2.4} position={[10, 4, 4]} rotation={[0, -Math.PI / 3, 0]} scale={[10, 8, 1]} color="#ffd885" />
        <Lightformer form="circle" intensity={2.6} position={[0, -4, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={12} color="#78253a" />
      </Environment>

      <CameraRig
        stage={stage}
        currentFloor={currentFloor}
        activeRoom={activeRoom}
        openingDoorRoom={openingDoorRoom}
        doorPhase={doorPhase}
        focusMemoryPos={focusMemoryPos}
        journeyProgress={journeyProgress}
        controlsEnabled={controlsEnabled}
        isMobile={isMobile}
      />

      {stage === 'room' && activeRoom && (
        <RoomSwipeControls
          activeRoom={activeRoom}
          enabled={controlsEnabled}
          isMobile={isMobile}
          focusMemoryPos={focusMemoryPos}
          turnSignal={roomTurnSignal}
        />
      )}

      <Suspense fallback={null}>
        {stage === 'opening' && (
          <OpeningHeartScene
            igniteProgress={igniteProgress}
            reveal={revealOpening}
            surge={igniteProgress * 0.45}
          />
        )}

        {stage === 'journey' && <JourneyTunnelScene progress={journeyProgress} />}

        {stage === 'hallway' && (
          <HallwayScene
            currentFloor={currentFloor}
            openingRoomId={openingDoorRoom?.id ?? null}
            doorPhase={doorPhase}
            onHoverDoor={onHoverDoor}
            onSelectDoor={onSelectDoor}
            onOpenLetterBox={onOpenLetterBox}
            onHoverLetterBox={onHoverLetterBox}
            isMobile={isMobile}
          />
        )}

        {stage === 'room' && activeRoom && (
          <MemoryRoomScene
            room={activeRoom}
            onSelectMemory={onSelectMemory}
            onHoverMemory={onHoverMemory}
            isMobile={isMobile}
          />
        )}
      </Suspense>

      <EffectComposer multisampling={isMobile ? 0 : 2}>
        <Bloom
          mipmapBlur
          luminanceThreshold={0.96}
          intensity={stage === 'journey' ? 0.95 : activeRoom?.isGrandGolden || currentFloor === TOTAL_FLOORS ? 0.48 : 0.36}
          radius={0.6}
        />
        <Vignette offset={0.38} darkness={stage === 'journey' ? 0.32 : 0.28} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </Canvas>
  );
}
