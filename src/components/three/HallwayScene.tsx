import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import {
  ATRIUM_RADIUS,
  FLOOR_HEIGHT,
  FLOORS,
  MEMORY_ROOMS,
  TOTAL_FLOORS,
} from '../../data/memories';
import type { DoorPhase, MemoryRoom } from '../../types';
import { createSculptedHeartGeometry } from '../../three/heartGeometry';
import { createMarbleTextures } from '../../three/textures';
import { MemoryDoor } from './MemoryDoor';
import { GoldenLetterBox } from './GoldenLetterBox';
import { ParticlesField } from './ParticlesField';

interface HallwaySceneProps {
  currentFloor: number;
  openingRoomId: string | null;
  doorPhase: DoorPhase;
  onHoverDoor: (room: MemoryRoom | null) => void;
  onSelectDoor: (room: MemoryRoom) => void;
  onOpenLetterBox: () => void;
  onHoverLetterBox: (hovered: boolean) => void;
  isMobile?: boolean;
}

const TOTAL_HEIGHT = FLOOR_HEIGHT * TOTAL_FLOORS + 8.5;

export function HallwayScene({
  currentFloor,
  openingRoomId,
  doorPhase,
  onHoverDoor,
  onSelectDoor,
  onOpenLetterBox,
  onHoverLetterBox,
  isMobile = false,
}: HallwaySceneProps) {
  const spireRef = useRef<THREE.Group>(null);
  const crownHeartRef = useRef<THREE.Mesh>(null);
  const goldRingsRef = useRef<THREE.Group>(null);

  const wallMarble = useMemo(
    () => createMarbleTextures('#381421', '#732942', '#ecc294', 6, 6, 11),
    []
  );
  const goldMarble = useMemo(
    () => createMarbleTextures('#704d16', '#b8832c', '#ffeba6', 4, 2, 77),
    []
  );

  const crystalHeartGeom = useMemo(() => createSculptedHeartGeometry(48, 24, 0.068, 0.56), []);

  // Evenly spaced perimeter fluted columns soaring all 5 floors seamlessly
  const columnAngles = useMemo(() => {
    const arr: number[] = [];
    const count = 12;
    for (let i = 0; i < count; i++) {
      arr.push((i / count) * Math.PI * 2);
    }
    return arr;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (spireRef.current) {
      spireRef.current.position.y = FLOOR_HEIGHT * 3.85 + Math.sin(t * 0.45) * 0.25;
    }
    if (crownHeartRef.current) {
      crownHeartRef.current.rotation.y = t * 0.28;
      const beat = 1 + Math.pow(0.5 + 0.5 * Math.sin(t * 2.15), 6) * 0.08;
      crownHeartRef.current.scale.setScalar(beat);
    }
    if (goldRingsRef.current) {
      goldRingsRef.current.children.forEach((child, idx) => {
        child.rotation.z = t * (0.12 + idx * 0.04) * (idx % 2 === 0 ? 1 : -1);
      });
    }
  });

  const activeFloorMeta = FLOORS[currentFloor - 1] ?? FLOORS[0];

  return (
    <group>
      {/* Warm velvet rose-burgundy atmosphere (shifts radiant gold on Floor 5!) */}
      <color
        attach="background"
        args={[activeFloorMeta.isGolden ? '#241605' : '#1b0710']}
      />
      <fogExp2
        attach="fog"
        args={[activeFloorMeta.isGolden ? '#2d1c06' : '#1f0913', 0.015]}
      />

      {/* Rich Multi-Floor Architectural Lighting — balanced, crisp, zero glare */}
      <hemisphereLight args={['#ffe4d6', '#3d1323', 1.05]} />
      <directionalLight position={[0, TOTAL_HEIGHT + 6, 12]} intensity={1.15} color="#ffebd2" />
      <pointLight position={[0, 5.5, 4]} intensity={10} distance={34} decay={1.6} color="#ffc9d6" />
      <pointLight position={[0, 14, 4]} intensity={10} distance={34} decay={1.6} color="#ffd5ad" />
      <pointLight position={[0, 22, 4]} intensity={11} distance={34} decay={1.6} color="#ffe0b5" />
      {/* Warm royal golden glow on top floor (Floor 4) */}
      <pointLight position={[0, FLOOR_HEIGHT * 3 + 7.2, -4]} intensity={22} distance={42} decay={1.4} color="#ffd86e" />
      <pointLight position={[0, FLOOR_HEIGHT * 3 + 3.5, 3]} intensity={12} distance={30} decay={1.5} color="#fff0bd" />

      {/* Ground Floor Polished Reflective Rose-Obsidian Mirror Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[ATRIUM_RADIUS + 0.6, 64]} />
        <MeshReflectorMaterial
          mirror={0.62}
          blur={isMobile ? [120, 40] : [280, 80]}
          resolution={isMobile ? 256 : 512}
          mixBlur={0.75}
          mixStrength={1.2}
          roughness={0.26}
          depthScale={0.4}
          color="#2c0f1b"
          metalness={0.48}
        />
      </mesh>

      {/* Seamless Soaring Circular Atrium Outer Shell (smooth cylinder — ZERO pinched joints!) */}
      <mesh position={[0, TOTAL_HEIGHT / 2 - 0.5, 0]}>
        <cylinderGeometry args={[ATRIUM_RADIUS + 0.1, ATRIUM_RADIUS + 0.1, TOTAL_HEIGHT + 1, 64, 1, true]} />
        <meshStandardMaterial
          map={wallMarble.map}
          roughnessMap={wallMarble.roughnessMap}
          bumpMap={wallMarble.bumpMap}
          bumpScale={0.025}
          roughness={0.48}
          metalness={0.18}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Top Floor (Floor 4) Royal Golden Upper Rotunda Wall Band */}
      <mesh position={[0, FLOOR_HEIGHT * 3 + 6.5, 0]}>
        <cylinderGeometry args={[ATRIUM_RADIUS - 0.04, ATRIUM_RADIUS - 0.04, 13.8, 64, 1, true]} />
        <meshStandardMaterial
          map={goldMarble.map}
          roughnessMap={goldMarble.roughnessMap}
          emissive="#8a5a12"
          emissiveIntensity={0.28}
          roughness={0.24}
          metalness={0.78}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Soaring Luminous Gilded Dome Ceiling (warm golden sky glow — NO black flat cap!) */}
      <mesh position={[0, TOTAL_HEIGHT - 1.2, 0]} scale={[1, 0.55, 1]}>
        <sphereGeometry args={[ATRIUM_RADIUS + 0.15, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#6e4214"
          emissive="#d99b38"
          emissiveIntensity={0.42}
          roughness={0.32}
          metalness={0.62}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Radiant Golden Sky Oculus Crown at the Peak of the Heart */}
      <mesh position={[0, TOTAL_HEIGHT + 7.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[7.2, 48]} />
        <meshBasicMaterial color="#ffebb3" transparent opacity={0.75} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[0, TOTAL_HEIGHT + 7.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[7.2, 0.22, 16, 64]} />
        <meshStandardMaterial color="#ffe494" emissive="#ffc64a" emissiveIntensity={1.6} metalness={0.95} toneMapped={false} />
      </mesh>

      {/* Seamless Slender Fluted Marble & Gold Pilasters Running Straight Up All 5 Floors */}
      {columnAngles.map((a, idx) => {
        const x = Math.cos(a) * (ATRIUM_RADIUS - 0.55);
        const z = Math.sin(a) * (ATRIUM_RADIUS - 0.55);
        return (
          <group key={idx} position={[x, 0, z]}>
            <mesh position={[0, TOTAL_HEIGHT / 2, 0]}>
              <cylinderGeometry args={[0.38, 0.44, TOTAL_HEIGHT, 16]} />
              <meshStandardMaterial
                color="#e8c3a0"
                emissive="#8a4c32"
                emissiveIntensity={0.08}
                metalness={0.68}
                roughness={0.28}
              />
            </mesh>
            {/* Continuous warm vertical uplight filament along every column */}
            <mesh position={[-Math.cos(a) * 0.46, TOTAL_HEIGHT / 2, -Math.sin(a) * 0.46]}>
              <boxGeometry args={[0.07, TOTAL_HEIGHT - 2, 0.07]} />
              <meshBasicMaterial color="#ffdca8" transparent opacity={0.55} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      {/* 5 SWEEPING CIRCULAR FLOOR BALCONIES (Floors 1–5) */}
      {FLOORS.map((fl) => {
        const isTop = Boolean(fl.isGolden);
        const isActive = fl.floor === currentFloor;
        const innerR = isTop ? 8.2 : 11.2;
        const outerR = ATRIUM_RADIUS + 0.05;

        return (
          <group key={fl.floor} position={[0, fl.y, 0]}>
            {/* Floor balcony slab (Floors 2–5 float as majestic cantilevered rings!) */}
            {fl.floor > 1 && (
              <>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
                  <ringGeometry args={[innerR, outerR, 64]} />
                  <meshStandardMaterial
                    color={isTop ? '#a87b22' : '#4a1d2d'}
                    emissive={isTop ? '#c98e1e' : fl.accent}
                    emissiveIntensity={isTop ? 0.34 : isActive ? 0.14 : 0.04}
                    roughness={isTop ? 0.18 : 0.32}
                    metalness={isTop ? 0.88 : 0.32}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                {/* Underside thickness rim ring so viewing from below looks rich & architectural */}
                <mesh position={[0, -0.22, 0]}>
                  <cylinderGeometry args={[innerR, innerR, 0.42, 64, 1, true]} />
                  <meshStandardMaterial
                    color={isTop ? '#f2c95e' : '#c99374'}
                    metalness={0.88}
                    roughness={0.22}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                {/* Luminous floor edge trim halo */}
                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
                  <torusGeometry args={[innerR, isTop ? 0.16 : 0.09, 14, 72]} />
                  <meshStandardMaterial
                    color={isTop ? '#ffe68c' : fl.accent}
                    emissive={isTop ? '#ffca4b' : fl.accent}
                    emissiveIntensity={isTop ? 1.8 : isActive ? 1.35 : 0.45}
                    metalness={0.9}
                    toneMapped={false}
                  />
                </mesh>

                {/* Translucent Frosted Glass Balustrade + Golden Handrail */}
                <mesh position={[0, 0.62, 0]}>
                  <cylinderGeometry args={[innerR + 0.08, innerR + 0.08, 1.1, 64, 1, true]} />
                  <meshPhysicalMaterial
                    color={isTop ? '#ffe9a8' : '#ffdce6'}
                    transparent
                    opacity={isTop ? 0.24 : 0.16}
                    roughness={0.08}
                    metalness={0.15}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                  />
                </mesh>
                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 1.18, 0]}>
                  <torusGeometry args={[innerR + 0.08, isTop ? 0.07 : 0.045, 12, 72]} />
                  <meshStandardMaterial
                    color={isTop ? '#ffe38a' : '#ecc7a0'}
                    emissive={isTop ? '#ffca4b' : '#ffb899'}
                    emissiveIntensity={isTop ? 0.75 : 0.2}
                    metalness={0.96}
                    roughness={0.14}
                  />
                </mesh>
              </>
            )}

            {/* Extra Royal Golden Carpet Runway on Floor 5 leading straight into the Huge Golden Door! */}
            {isTop && (
              <mesh position={[0, 0.04, -11.4]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[5.4, 7.6]} />
                <meshStandardMaterial
                  color="#ffe085"
                  emissive="#e8a623"
                  emissiveIntensity={0.62}
                  roughness={0.22}
                  metalness={0.85}
                />
              </mesh>
            )}

            {/* Subtle luminous ring inlay on Ground Floor */}
            {fl.floor === 1 && (
              <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[10.8, 11.0, 64]} />
                <meshStandardMaterial
                  color="#f0c4a0"
                  emissive="#ff9eb8"
                  emissiveIntensity={0.65}
                  metalness={0.92}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Unobstructed Ceiling Crown — bright spotlight beam removed so every door view is razor-clear */}
      <group ref={spireRef} position={[0, FLOOR_HEIGHT * 3.85, 0]}>
        <mesh ref={crownHeartRef} geometry={crystalHeartGeom} scale={0.78}>
          <meshPhysicalMaterial
            color="#ff3b6b"
            emissive="#ff7096"
            emissiveIntensity={1.25}
            roughness={0.12}
            metalness={0.2}
            clearcoat={1}
          />
        </mesh>
        <group ref={goldRingsRef}>
          <mesh>
            <torusGeometry args={[2.1, 0.035, 16, 84]} />
            <meshStandardMaterial color="#ffe08c" emissive="#ffc857" emissiveIntensity={0.65} metalness={0.96} roughness={0.16} />
          </mesh>
          <mesh rotation={[Math.PI * 0.35, 0.4, 0]}>
            <torusGeometry args={[2.8, 0.022, 16, 84]} />
            <meshStandardMaterial color="#ffaac0" emissive="#ff7096" emissiveIntensity={0.5} metalness={0.85} />
          </mesh>
        </group>
      </group>

      {/* ALL 13 INTERACTIVE DOORS (Floors 1–3 × 4 real rooms + Top Floor HUGE Golden Door!) */}
      {MEMORY_ROOMS.map((room) => (
        <MemoryDoor
          key={room.id}
          room={room}
          doorPhase={openingRoomId === room.id ? doorPhase : null}
          isDimmed={openingRoomId !== null && openingRoomId !== room.id}
          onHover={onHoverDoor}
          onSelect={onSelectDoor}
        />
      ))}

      {/* Royal Golden Letter Box standing right beside the Golden Door on the Top Floor */}
      <GoldenLetterBox onOpen={onOpenLetterBox} onHover={onHoverLetterBox} />

      {/* Soaring Shimmering Particles across ALL 5 Floors */}
      <ParticlesField
        count={isMobile ? 260 : 620}
        spread={[30, TOTAL_HEIGHT - 2, 30]}
        center={[0, TOTAL_HEIGHT * 0.48, 0]}
        colorA="#ff6b92"
        colorB="#ffc8d8"
        colorC="#ffdf85"
        size={0.22}
        speed={0.22}
        opacity={0.76}
        rise
      />
    </group>
  );
}
