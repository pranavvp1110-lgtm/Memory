import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import type { DoorPhase, MemoryRoom } from '../../types';
import { createDoorPlaqueTexture, createRadialGlowTexture } from '../../three/textures';

interface MemoryDoorProps {
  room: MemoryRoom;
  doorPhase: DoorPhase;
  isDimmed?: boolean;
  onHover: (room: MemoryRoom | null) => void;
  onSelect: (room: MemoryRoom) => void;
}

export function MemoryDoor({
  room,
  doorPhase,
  isDimmed = false,
  onHover,
  onSelect,
}: MemoryDoorProps) {
  const isOpening = doorPhase === 'opening' || doorPhase === 'entering';
  const isApproaching = doorPhase === 'approach';
  const [hovered, setHovered] = useState(false);
  const leftPivotRef = useRef<THREE.Group>(null);
  const rightPivotRef = useRef<THREE.Group>(null);
  const portalGlowRef = useRef<THREE.MeshBasicMaterial>(null);
  const haloGroupRef = useRef<THREE.Group>(null);
  const haloMeshRef = useRef<THREE.Mesh>(null);
  const accentLightRef = useRef<THREE.PointLight>(null);
  const crownRef = useRef<THREE.Group>(null);

  const isGold = Boolean(room.isGrandGolden);

  const plaqueTex = useMemo(
    () =>
      createDoorPlaqueTexture(
        isGold ? 'TOP FLOOR' : `${room.number}`,
        room.title,
        room.theme.accent
      ),
    [isGold, room.number, room.title, room.theme.accent]
  );

  const portalTex = useMemo(
    () =>
      createRadialGlowTexture(
        isGold ? 'rgba(255, 248, 210, 1)' : 'rgba(255, 245, 232, 1)',
        room.theme.glow + 'cc'
      ),
    [isGold, room.theme.glow]
  );

  // Smoothly animate double door leaves physically swinging open
  useEffect(() => {
    const left = leftPivotRef.current;
    const right = rightPivotRef.current;
    if (!left || !right) return;

    if (isOpening) {
      gsap.to(left.rotation, { y: -Math.PI * 0.62, duration: 1.25, ease: 'power3.inOut' });
      gsap.to(right.rotation, { y: Math.PI * 0.62, duration: 1.25, ease: 'power3.inOut' });
    } else if (isApproaching) {
      // Hold door closed while camera glides right up to it, glowing brightly!
      gsap.to(left.rotation, { y: 0, duration: 0.35, ease: 'power2.out' });
      gsap.to(right.rotation, { y: 0, duration: 0.35, ease: 'power2.out' });
    } else if (hovered) {
      gsap.to(left.rotation, { y: -0.09, duration: 0.45, ease: 'power2.out' });
      gsap.to(right.rotation, { y: 0.09, duration: 0.45, ease: 'power2.out' });
    } else {
      gsap.to(left.rotation, { y: 0, duration: 0.55, ease: 'power2.out' });
      gsap.to(right.rotation, { y: 0, duration: 0.55, ease: 'power2.out' });
    }
  }, [isOpening, isApproaching, hovered]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (portalGlowRef.current) {
      portalGlowRef.current.opacity = THREE.MathUtils.lerp(
        portalGlowRef.current.opacity,
        isOpening ? 1.0 : hovered ? 0.92 : isGold ? 0.8 : 0.55,
        delta * 4
      );
    }
    if (accentLightRef.current) {
      const base = isGold ? 16 : 3.4;
      const targetIntensity = isOpening
        ? isGold
          ? 28
          : 12
        : hovered
          ? isGold
            ? 24
            : 7.2
          : isDimmed
            ? 1.4
            : base + Math.sin(t * 1.4 + room.doorPosition[0]) * (isGold ? 2.4 : 0.4);
      accentLightRef.current.intensity = THREE.MathUtils.lerp(
        accentLightRef.current.intensity,
        targetIntensity,
        delta * 4
      );
    }
    if (haloGroupRef.current) {
      haloGroupRef.current.rotation.z =
        t * (isGold ? 0.08 : room.doorStyle === 'celestial-compass' ? 0.3 : 0.1);
      const scale = THREE.MathUtils.lerp(
        haloGroupRef.current.scale.x,
        hovered || isOpening ? 1.07 : 1.0,
        delta * 3.5
      );
      haloGroupRef.current.scale.setScalar(scale);
    }
    if (haloMeshRef.current) {
      haloMeshRef.current.rotation.z = t * 0.25;
      const scale = THREE.MathUtils.lerp(
        haloMeshRef.current.scale.x,
        hovered || isOpening ? 1.07 : 1.0,
        delta * 3.5
      );
      haloMeshRef.current.scale.setScalar(scale);
    }
    if (crownRef.current && room.doorStyle === 'celestial-compass') {
      crownRef.current.rotation.z = -t * 0.22;
    }
  });

  const handlePointerOver = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
    onHover(room);
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = 'default';
    onHover(null);
  };

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onSelect(room);
  };

  // Distinct warm luminous leaf palettes (no pitch-black slabs)
  const leafColors: Record<MemoryRoom['doorStyle'], string> = {
    'blush-arch': '#693444',
    'sunlit-baroque': '#754b26',
    'celestial-compass': '#1c3e59',
    'velvet-cathedral': '#5c1a2a',
    'pearl-sanctuary': '#473661',
    'royal-golden': '#d4a33a',
  };
  const leafColor = leafColors[room.doorStyle];

  // Clean flush architectural dimensions (grand double-height scale for the Golden Door!)
  const doorScale = isGold ? 1.92 : 1.0;

  return (
    <group
      position={room.doorPosition}
      rotation={[0, room.doorRotationY, 0]}
      scale={[doorScale, doorScale, doorScale]}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Seamless stepped marble threshold plinth */}
      <mesh position={[0, 0.1, 0.22]}>
        <boxGeometry args={[3.5, 0.2, 1.15]} />
        <meshStandardMaterial
          color={isGold ? '#b8872c' : room.theme.floor}
          roughness={isGold ? 0.18 : 0.3}
          metalness={isGold ? 0.85 : 0.25}
        />
      </mesh>
      <mesh position={[0, 0.205, 0.78]}>
        <boxGeometry args={[3.5, 0.035, 0.06]} />
        <meshStandardMaterial
          color={room.theme.arch}
          emissive={room.theme.accent}
          emissiveIntensity={hovered || isOpening || isGold ? 1.35 : 0.45}
          metalness={0.94}
          roughness={0.18}
        />
      </mesh>

      {/* Flush cylindrical fluted pilasters (stops cleanly at arch springline — zero jagged corner joints!) */}
      {[-1.36, 1.36].map((px) => (
        <group key={px} position={[px, 0.2, 0.12]}>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.22, 0.25, 0.24, 20]} />
            <meshStandardMaterial
              color={room.theme.arch}
              metalness={0.92}
              roughness={isGold ? 0.14 : 0.22}
            />
          </mesh>
          <mesh position={[0, 2.02, 0]}>
            <cylinderGeometry args={[0.16, 0.19, 3.6, 20]} />
            <meshStandardMaterial
              color={isGold ? '#f5cd6a' : room.theme.wall}
              emissive={isGold ? '#c98d1a' : room.theme.glow}
              emissiveIntensity={isGold ? 0.2 : 0.05}
              metalness={isGold ? 0.94 : 0.3}
              roughness={isGold ? 0.14 : 0.32}
            />
          </mesh>
          <mesh position={[0, 3.86, 0]}>
            <cylinderGeometry args={[0.24, 0.17, 0.22, 20]} />
            <meshStandardMaterial
              color={room.theme.arch}
              metalness={0.94}
              roughness={0.16}
            />
          </mesh>
        </group>
      ))}

      {/* Smooth Continuous Half-Round Arch Header aligned flush onto pilaster capitals */}
      <mesh position={[0, 4.08, 0.12]}>
        <torusGeometry args={[1.36, 0.17, 16, 48, Math.PI]} />
        <meshStandardMaterial
          color={isGold ? '#f7d16f' : room.theme.wall}
          emissive={isGold ? '#e0a52d' : room.theme.glow}
          emissiveIntensity={isGold ? 0.3 : 0.06}
          metalness={isGold ? 0.95 : 0.32}
          roughness={isGold ? 0.14 : 0.32}
        />
      </mesh>
      <mesh position={[0, 4.08, 0.27]}>
        <torusGeometry args={[1.32, 0.055, 14, 56, Math.PI]} />
        <meshStandardMaterial
          color={room.theme.arch}
          emissive={room.theme.accent}
          emissiveIntensity={hovered || isOpening || isGold ? 1.8 : 0.65}
          metalness={0.95}
          roughness={0.15}
          toneMapped={false}
        />
      </mesh>

      {/* Luminous arched backing behind the double doors */}
      <mesh position={[0, 2.15, -0.22]}>
        <planeGeometry args={[2.55, 3.9]} />
        <meshBasicMaterial
          color={isOpening || isGold ? '#fff3cc' : room.theme.accent}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 4.08, -0.22]}>
        <circleGeometry args={[1.28, 36, 0, Math.PI]} />
        <meshBasicMaterial
          color={isOpening || isGold ? '#fff5d4' : room.theme.accent}
          toneMapped={false}
        />
      </mesh>

      {/* Soft ambient portal bloom panel */}
      <mesh position={[0, 2.35, -0.14]}>
        <planeGeometry args={[2.7, 4.6]} />
        <meshBasicMaterial
          ref={portalGlowRef}
          map={portalTex}
          color={room.theme.accent}
          transparent
          opacity={isGold ? 0.8 : 0.55}
          toneMapped={false}
        />
      </mesh>

      {/* Radiant glowing center seam between the double doors (replaces dark gap) */}
      <mesh position={[0, 2.1, 0.14]}>
        <boxGeometry args={[0.045, 3.76, 0.04]} />
        <meshBasicMaterial
          color={isGold ? '#fff2be' : room.theme.accent}
          transparent
          opacity={hovered || isOpening || isGold ? 1 : 0.72}
          toneMapped={false}
        />
      </mesh>

      {/* Physically Hinged Left Door Leaf */}
      <group ref={leftPivotRef} position={[-1.2, 0.2, 0.08]}>
        <group position={[0.595, 1.9, 0]}>
          <mesh>
            <boxGeometry args={[1.18, 3.8, 0.12]} />
            <meshStandardMaterial
              color={leafColor}
              emissive={isGold ? '#9e6b14' : room.theme.glow}
              emissiveIntensity={isGold ? 0.26 : 0.05}
              roughness={isGold ? 0.16 : 0.32}
              metalness={isGold ? 0.92 : 0.32}
            />
          </mesh>
          {/* Upper beveled gilded molding panel */}
          <mesh position={[0, 0.88, 0.072]}>
            <boxGeometry args={[0.82, 1.48, 0.032]} />
            <meshStandardMaterial
              color={isGold ? '#ffe38c' : room.theme.arch}
              emissive={isGold ? '#e0a52d' : room.theme.accent}
              emissiveIntensity={hovered || isOpening || isGold ? 0.65 : 0.18}
              metalness={0.94}
              roughness={0.18}
            />
          </mesh>
          {/* Lower molding panel */}
          <mesh position={[0, -0.84, 0.072]}>
            <boxGeometry args={[0.82, 1.18, 0.032]} />
            <meshStandardMaterial
              color={isGold ? '#f5cb62' : room.theme.arch}
              metalness={0.92}
              roughness={0.22}
            />
          </mesh>
          {/* Brass ring handle */}
          <mesh position={[0.42, -0.05, 0.12]}>
            <torusGeometry args={[0.085, 0.018, 12, 24]} />
            <meshStandardMaterial color="#ffe4a3" metalness={0.98} roughness={0.12} />
          </mesh>
        </group>
      </group>

      {/* Physically Hinged Right Door Leaf */}
      <group ref={rightPivotRef} position={[1.2, 0.2, 0.08]}>
        <group position={[-0.595, 1.9, 0]}>
          <mesh>
            <boxGeometry args={[1.18, 3.8, 0.12]} />
            <meshStandardMaterial
              color={leafColor}
              emissive={isGold ? '#9e6b14' : room.theme.glow}
              emissiveIntensity={isGold ? 0.26 : 0.05}
              roughness={isGold ? 0.16 : 0.32}
              metalness={isGold ? 0.92 : 0.32}
            />
          </mesh>
          <mesh position={[0, 0.88, 0.072]}>
            <boxGeometry args={[0.82, 1.48, 0.032]} />
            <meshStandardMaterial
              color={isGold ? '#ffe38c' : room.theme.arch}
              emissive={isGold ? '#e0a52d' : room.theme.accent}
              emissiveIntensity={hovered || isOpening || isGold ? 0.65 : 0.18}
              metalness={0.94}
              roughness={0.18}
            />
          </mesh>
          <mesh position={[0, -0.84, 0.072]}>
            <boxGeometry args={[0.82, 1.18, 0.032]} />
            <meshStandardMaterial
              color={isGold ? '#f5cb62' : room.theme.arch}
              metalness={0.92}
              roughness={0.22}
            />
          </mesh>
          <mesh position={[-0.42, -0.05, 0.12]}>
            <torusGeometry args={[0.085, 0.018, 12, 24]} />
            <meshStandardMaterial color="#ffe4a3" metalness={0.98} roughness={0.12} />
          </mesh>
        </group>
      </group>

      {/* UNIQUE CROWN / TRANSOM per Door Style */}
      <group position={[0, 4.18, 0.14]}>
        {room.doorStyle === 'royal-golden' && (
          <group ref={haloGroupRef} position={[0, 0.35, -0.05]}>
            {/* Towering Royal Golden Sunburst Rays */}
            {Array.from({ length: 16 }).map((_, i) => (
              <mesh key={i} rotation={[0, 0, (i / 16) * Math.PI * 2]}>
                <boxGeometry args={[0.045, i % 2 === 0 ? 2.85 : 2.1, 0.04]} />
                <meshStandardMaterial
                  color="#ffe68f"
                  emissive="#ffca4b"
                  emissiveIntensity={hovered || isOpening ? 2.6 : 1.7}
                  metalness={0.95}
                  roughness={0.12}
                  toneMapped={false}
                />
              </mesh>
            ))}
            <mesh>
              <torusGeometry args={[1.05, 0.042, 16, 64]} />
              <meshStandardMaterial
                color="#fff0b5"
                emissive="#ffd257"
                emissiveIntensity={2.1}
                metalness={0.96}
                roughness={0.1}
                toneMapped={false}
              />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.38, 24, 24]} />
              <meshBasicMaterial color="#fff8d6" toneMapped={false} />
            </mesh>
          </group>
        )}

        {room.doorStyle === 'blush-arch' && (
          <group ref={haloGroupRef}>
            <mesh position={[0, 0.48, 0]}>
              <octahedronGeometry args={[0.26, 1]} />
              <meshStandardMaterial
                color="#ffd1de"
                emissive="#ff9cb5"
                emissiveIntensity={hovered || isOpening ? 2.1 : 1.1}
                roughness={0.1}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0.48, 0]}>
              <torusGeometry args={[0.52, 0.02, 12, 48]} />
              <meshStandardMaterial color="#ecc7ae" metalness={0.95} roughness={0.18} />
            </mesh>
          </group>
        )}

        {room.doorStyle === 'sunlit-baroque' && (
          <group ref={haloGroupRef} position={[0, 0.45, 0]}>
            {Array.from({ length: 12 }).map((_, i) => (
              <mesh key={i} rotation={[0, 0, (i / 12) * Math.PI * 2]}>
                <boxGeometry args={[0.028, 1.1, 0.028]} />
                <meshStandardMaterial
                  color="#ffcf78"
                  emissive="#ffb85c"
                  emissiveIntensity={hovered || isOpening ? 1.8 : 0.9}
                  metalness={0.9}
                  toneMapped={false}
                />
              </mesh>
            ))}
            <mesh>
              <sphereGeometry args={[0.22, 20, 20]} />
              <meshBasicMaterial color="#fff1c4" toneMapped={false} />
            </mesh>
          </group>
        )}

        {room.doorStyle === 'celestial-compass' && (
          <group position={[0, 0.45, 0]}>
            <mesh ref={haloMeshRef}>
              <torusGeometry args={[0.62, 0.024, 12, 64]} />
              <meshStandardMaterial
                color="#ddaa80"
                emissive="#6bc7ea"
                emissiveIntensity={hovered || isOpening ? 1.8 : 0.85}
                metalness={0.92}
              />
            </mesh>
            <group ref={crownRef}>
              <mesh rotation={[0, 0, Math.PI / 4]}>
                <torusGeometry args={[0.42, 0.018, 12, 4]} />
                <meshStandardMaterial
                  color="#9ce2ff"
                  emissive="#62bce6"
                  emissiveIntensity={1.4}
                  toneMapped={false}
                />
              </mesh>
            </group>
          </group>
        )}

        {room.doorStyle === 'velvet-cathedral' && (
          <group ref={haloGroupRef} position={[0, 0.45, 0]}>
            <mesh>
              <torusGeometry args={[0.58, 0.032, 16, 48]} />
              <meshStandardMaterial color="#ecc074" metalness={0.95} roughness={0.16} />
            </mesh>
            <mesh>
              <circleGeometry args={[0.54, 32]} />
              <meshStandardMaterial
                color="#bf1f46"
                emissive="#f04b73"
                emissiveIntensity={hovered || isOpening ? 2.2 : 1.15}
                toneMapped={false}
              />
            </mesh>
          </group>
        )}

        {room.doorStyle === 'pearl-sanctuary' && (
          <group ref={haloGroupRef} position={[0, 0.45, 0]}>
            <mesh>
              <torusGeometry args={[0.62, 0.024, 16, 64]} />
              <meshStandardMaterial
                color="#e9dcf8"
                emissive="#cfaeff"
                emissiveIntensity={hovered || isOpening ? 2.0 : 1.0}
                toneMapped={false}
              />
            </mesh>
            <mesh>
              <torusGeometry args={[0.4, 0.02, 16, 48]} />
              <meshStandardMaterial
                color="#ffe0b3"
                emissive="#ffe2b8"
                emissiveIntensity={hovered || isOpening ? 1.8 : 0.8}
                toneMapped={false}
              />
            </mesh>
          </group>
        )}
      </group>

      {/* Crisp Etched Nameplate */}
      <mesh position={[0, isGold ? 6.18 : 5.58, 0.25]}>
        <planeGeometry args={[isGold ? 2.7 : 2.9, isGold ? 0.9 : 0.96]} />
        <meshBasicMaterial map={plaqueTex} transparent depthWrite={false} />
      </mesh>

      {/* Warm Door Accent Lighting */}
      <pointLight
        ref={accentLightRef}
        position={[0, 2.5, 1.8]}
        color={room.theme.glow}
        distance={isGold ? 26 : 10}
        decay={isGold ? 1.3 : 1.8}
        intensity={isGold ? 16 : 3.4}
      />

      {/* Side sconce glowing pearl orbs */}
      {[-1.72, 1.72].map((sx) => (
        <group key={sx} position={[sx, 2.2, 0.3]}>
          <mesh>
            <cylinderGeometry args={[0.04, 0.04, 0.32, 12]} />
            <meshStandardMaterial color={room.theme.arch} metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <sphereGeometry args={[isGold ? 0.14 : 0.095, 16, 16]} />
            <meshBasicMaterial color={isGold ? '#fff2be' : room.theme.accent} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
