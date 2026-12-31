import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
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

interface CameraRigProps {
  stage: SceneStage;
  currentFloor: number;
  activeRoom: MemoryRoom | null;
  openingDoorRoom: MemoryRoom | null;
  doorPhase: DoorPhase;
  focusMemoryPos: THREE.Vector3 | null;
  journeyProgress: number;
  controlsEnabled: boolean;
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
}: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    const controls = controlsRef.current;
    gsap.killTweensOf(camera.position);
    if (controls) gsap.killTweensOf(controls.target);

    if (stage === 'opening') {
      camera.position.set(0, 0.35, 8.2);
      camera.lookAt(0, 0.25, 0);
      if (controls) {
        controls.target.set(0, 0.25, 0);
        controls.update();
      }
    } else if (stage === 'journey') {
      camera.position.set(0, 0, 7.2);
      camera.lookAt(0, 0, -25);
    } else if (stage === 'hallway' && !openingDoorRoom) {
      const floorY = (currentFloor - 1) * FLOOR_HEIGHT;
      const isTopGold = currentFloor === TOTAL_FLOORS;
      // Clear unobstructed view across all 4 doors (or centered on the HUGE Golden Door!)
      const camZ = isTopGold ? 11.4 : 8.6;
      const camY = floorY + (isTopGold ? 4.4 : 3.2);
      const lookY = floorY + (isTopGold ? 5.2 : 3.0);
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
    } else if (stage === 'room' && activeRoom) {
      const isGold = Boolean(activeRoom.isGrandGolden);
      const isLarge = activeRoom.memories.length > 5;
      // Stand near the center of large 360° galleries so every frame wraps around her beautifully!
      const startZ = isGold ? 13.5 : isLarge ? 3.8 : 7.4;
      const endZ = isGold ? 9.6 : isLarge ? 2.4 : 4.6;
      const endY = isGold ? 4.0 : isLarge ? 3.2 : 2.45;
      gsap.fromTo(
        camera.position,
        { x: 0, y: isGold ? 4.2 : 2.8, z: startZ },
        { x: 0, y: endY, z: endZ, duration: 1.35, ease: 'power3.out' }
      );
      if (controls) {
        controls.target.set(0, isGold ? 4.2 : isLarge ? 3.3 : 2.45, isGold ? -3.2 : isLarge ? -0.5 : -2.5);
        controls.update();
      }
    }
  }, [stage, currentFloor, activeRoom, openingDoorRoom, camera]);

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

  const isGoldRoom = stage === 'room' && Boolean(activeRoom?.isGrandGolden);
  const isLargeGalleryRoom = stage === 'room' && (activeRoom?.memories.length ?? 0) > 5;

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={controlsEnabled && (stage === 'hallway' || stage === 'room') && !openingDoorRoom}
      enableZoom={stage === 'hallway' || stage === 'room'}
      enablePan={false}
      enableDamping
      dampingFactor={0.05}
      minDistance={isGoldRoom ? 6.0 : isLargeGalleryRoom ? 1.8 : stage === 'room' ? 4.2 : 6.0}
      maxDistance={isGoldRoom ? 18.0 : isLargeGalleryRoom ? 8.5 : stage === 'room' ? 8.8 : 26.0}
      minPolarAngle={Math.PI * 0.22}
      maxPolarAngle={Math.PI * 0.62}
      minAzimuthAngle={isLargeGalleryRoom ? -Infinity : stage === 'hallway' ? -1.15 : -0.9}
      maxAzimuthAngle={isLargeGalleryRoom ? Infinity : stage === 'hallway' ? 1.15 : 0.9}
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
      />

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
