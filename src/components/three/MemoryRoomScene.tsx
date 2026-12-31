import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import type { MemoryItem, MemoryRoom } from '../../types';
import { createMarbleTextures } from '../../three/textures';
import { createSculptedHeartGeometry } from '../../three/heartGeometry';
import { FloatingMemoryFrame } from './FloatingMemoryFrame';
import { ParticlesField } from './ParticlesField';

interface MemoryRoomSceneProps {
  room: MemoryRoom;
  onSelectMemory: (memory: MemoryItem, worldPos: THREE.Vector3) => void;
  onHoverMemory: (memory: MemoryItem | null) => void;
  isMobile?: boolean;
}

export function MemoryRoomScene({
  room,
  onSelectMemory,
  onHoverMemory,
  isMobile = false,
}: MemoryRoomSceneProps) {
  const heroGroupRef = useRef<THREE.Group>(null);
  const candlesRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Group>(null);
  const goldenHeartRef = useRef<THREE.Mesh>(null);

  const isGold = Boolean(room.isGrandGolden);
  const isLargeGallery = room.memories.length > 5;
  const isMegaGallery = room.memories.length > 20;

  // Grand Golden Room is MASSIVE; multi-memory photo/video rooms expand gracefully into panoramic rotundas!
  const roomRadius = isGold ? 21.5 : isMegaGallery ? 17.8 : isLargeGallery ? 15.8 : 11.4;
  const wallHeight = isGold ? 16.5 : isMegaGallery ? 15.0 : isLargeGallery ? 12.6 : 10.2;
  const pillarCount = isGold ? 16 : isMegaGallery ? 14 : isLargeGallery ? 12 : 10;

  const wallTex = useMemo(
    () =>
      createMarbleTextures(
        isGold ? '#7d5616' : room.theme.wall,
        isGold ? '#cc942e' : room.theme.floor,
        isGold ? '#fff0b3' : room.theme.arch,
        isGold ? 6 : 4,
        isGold ? 3 : 2,
        room.title.length * 17
      ),
    [isGold, room.theme.wall, room.theme.floor, room.theme.arch, room.title.length]
  );

  const goldenHeartGeom = useMemo(() => createSculptedHeartGeometry(56, 26, 0.088, 0.56), []);

  // Arrange floating memory frames along a curved arc OR a lush panoramic 360° museum ring
  const framePlacements = useMemo(() => {
    const n = room.memories.length;
    if (n > 5) {
      // Sweeping 360° gallery (2 tiers for 13–20 frames, 3 tiers for 21+ frames so zero overlap!)
      const tierCount = n > 20 ? 3 : n > 12 ? 2 : 1;
      const galleryRadius =
        isGold && tierCount === 3 ? 16.2 : tierCount === 3 ? 12.8 : tierCount === 2 ? 11.4 : 10.4;
      const counts = Array.from({ length: tierCount }, (_, t) =>
        Math.floor(n / tierCount) + (t < n % tierCount ? 1 : 0)
      );
      const yLevels = isGold
        ? tierCount === 3
          ? [2.7, 6.8, 10.9]
          : tierCount === 2
            ? [3.4, 7.8]
            : [3.6]
        : tierCount === 3
          ? [2.35, 5.45, 8.55]
          : tierCount === 2
            ? [2.65, 5.85]
            : [3.0];

      return room.memories.map((memory, i) => {
        const tier = i % tierCount;
        const idxInTier = Math.floor(i / tierCount);
        const totalInTier = counts[tier];
        const baseOffset = tier === 1 ? Math.PI / totalInTier : tier === 2 ? (Math.PI * 0.5) / totalInTier : 0;
        const angle = (idxInTier / totalInTier) * Math.PI * 2 + baseOffset;
        const x = Math.sin(angle) * galleryRadius;
        const z = -Math.cos(angle) * galleryRadius - 0.5;
        const y = yLevels[tier];
        const rotY = -angle;
        return {
          memory,
          position: [x, y, z] as [number, number, number],
          rotation: [0, rotY, 0] as [number, number, number],
        };
      });
    }

    const radius = n === 1 ? 0 : isGold ? 8.8 : 5.4;
    const arcSpan = Math.min(Math.PI * (isGold ? 0.78 : 0.72), (n - 1) * 0.58);
    return room.memories.map((memory, i) => {
      const ratio = n === 1 ? 0.5 : i / (n - 1);
      const angle = (ratio - 0.5) * arcSpan;
      const x = Math.sin(angle) * radius;
      const z = -Math.cos(angle) * radius - (isGold ? 1.5 : 0.4);
      const rotY = -angle * 0.92;
      return {
        memory,
        position: [x, isGold ? 3.55 : 2.55, z] as [number, number, number],
        rotation: [0, rotY, 0] as [number, number, number],
      };
    });
  }, [room.memories, isGold]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (heroGroupRef.current) {
      heroGroupRef.current.rotation.y = t * 0.14;
      if (room.doorStyle === 'sunlit-baroque') {
        heroGroupRef.current.children.forEach((child, idx) => {
          child.position.y = 4.2 + Math.sin(t * 0.5 + idx * 1.1) * 0.45 + (idx % 3) * 0.5;
        });
      }
    }
    if (ringsRef.current) {
      ringsRef.current.children.forEach((c, i) => {
        c.rotation.z = t * (0.14 + i * 0.06) * (i % 2 === 0 ? 1 : -1);
        c.rotation.x = Math.PI * 0.25 + i * 0.42 + Math.sin(t * 0.3) * 0.1;
      });
    }
    if (goldenHeartRef.current) {
      goldenHeartRef.current.rotation.y = t * 0.25;
      const beat = 1 + Math.pow(0.5 + 0.5 * Math.sin(t * 2.0), 6) * 0.075;
      goldenHeartRef.current.scale.setScalar(beat);
    }
    if (candlesRef.current) {
      candlesRef.current.children.forEach((candle, idx) => {
        const flame = candle.children[1];
        if (flame) {
          flame.scale.y = 0.85 + Math.sin(t * 9.0 + idx * 2.1) * 0.18;
        }
      });
    }
  });

  const pillarAngles = Array.from({ length: pillarCount }, (_, i) => (i / pillarCount) * Math.PI * 2);

  return (
    <group>
      <color attach="background" args={[room.theme.bg]} />
      <fogExp2 attach="fog" args={[room.theme.fog, isGold ? 0.015 : 0.026]} />

      {/* Room-specific cinematic lighting rig */}
      <hemisphereLight
        args={[room.theme.ambientLight, isGold ? '#593c0a' : room.theme.floor, isGold ? 1.1 : 0.78]}
      />
      <directionalLight
        position={[4, wallHeight + 4, 8]}
        intensity={isGold ? 2.1 : 1.35}
        color={room.theme.keyLight}
      />
      <pointLight
        position={[0, wallHeight * 0.78, -1.5]}
        intensity={isGold ? 32 : 12}
        distance={isGold ? 48 : 22}
        decay={isGold ? 1.2 : 1.6}
        color={room.theme.keyLight}
      />
      <pointLight
        position={[-roomRadius * 0.5, 4.5, -2.5]}
        intensity={isGold ? 16 : 6}
        distance={isGold ? 34 : 15}
        decay={1.6}
        color={room.theme.rimLight}
      />
      <pointLight
        position={[roomRadius * 0.5, 4.5, -2.5]}
        intensity={isGold ? 16 : 6}
        distance={isGold ? 34 : 15}
        decay={1.6}
        color={room.theme.rimLight}
      />
      <pointLight position={[0, 4.0, isGold ? 8.5 : 4.2]} intensity={isGold ? 12 : 4.5} distance={26} decay={1.6} color="#fff5e6" />

      {/* Reflective Marble Rotunda Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.5]}>
        <circleGeometry args={[roomRadius + 1.2, 64]} />
        <MeshReflectorMaterial
          mirror={isGold ? 0.72 : 0.55}
          blur={isMobile ? [100, 35] : [260, 80]}
          resolution={isMobile ? 256 : 512}
          mixBlur={0.72}
          mixStrength={isGold ? 1.45 : 1.05}
          roughness={isGold ? 0.16 : 0.3}
          depthScale={0.4}
          color={isGold ? '#4d350c' : room.theme.floor}
          metalness={isGold ? 0.86 : 0.42}
        />
      </mesh>

      {/* Circular Architectural Rotunda Walls */}
      <mesh position={[0, wallHeight / 2 - 0.1, -0.5]}>
        <cylinderGeometry args={[roomRadius, roomRadius, wallHeight, 64, 1, true]} />
        <meshStandardMaterial
          map={wallTex.map}
          roughnessMap={wallTex.roughnessMap}
          bumpMap={wallTex.bumpMap}
          bumpScale={0.03}
          emissive={isGold ? '#8f6012' : '#000000'}
          emissiveIntensity={isGold ? 0.25 : 0}
          roughness={isGold ? 0.22 : 0.48}
          metalness={isGold ? 0.78 : 0.18}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Grand Arched Overhead Rotunda Dome */}
      <mesh position={[0, wallHeight - 0.4, -0.5]} scale={[1, 0.52, 1]}>
        <sphereGeometry args={[roomRadius + 0.05, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color={isGold ? '#9e6f18' : room.theme.bg}
          emissive={isGold ? '#d49a2a' : room.theme.wall}
          emissiveIntensity={isGold ? 0.42 : 0.08}
          roughness={isGold ? 0.26 : 0.52}
          metalness={isGold ? 0.72 : 0.18}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Perimeter Architectural Colonnade */}
      {pillarAngles.map((a, idx) => {
        const px = Math.cos(a) * (roomRadius - 1.1);
        const pz = Math.sin(a) * (roomRadius - 1.1) - 0.5;
        return (
          <group key={idx} position={[px, 0, pz]}>
            <mesh position={[0, 0.35, 0]}>
              <cylinderGeometry args={[isGold ? 0.72 : 0.5, isGold ? 0.88 : 0.6, 0.7, 16]} />
              <meshStandardMaterial color={room.theme.arch} metalness={0.92} roughness={0.18} />
            </mesh>
            <mesh position={[0, wallHeight / 2 - 0.2, 0]}>
              <cylinderGeometry args={[isGold ? 0.52 : 0.34, isGold ? 0.6 : 0.4, wallHeight - 1.2, 16]} />
              <meshStandardMaterial
                color={isGold ? '#f5cb62' : room.doorStyle === 'pearl-sanctuary' ? '#dfd4f0' : room.theme.wall}
                emissive={isGold ? '#9e6b14' : '#000000'}
                emissiveIntensity={isGold ? 0.14 : 0}
                roughness={isGold ? 0.16 : 0.36}
                metalness={isGold ? 0.92 : 0.24}
              />
            </mesh>
            <mesh position={[0, wallHeight - 0.9, 0]}>
              <cylinderGeometry args={[isGold ? 0.82 : 0.56, isGold ? 0.56 : 0.38, 0.5, 16]} />
              <meshStandardMaterial color={room.theme.arch} metalness={0.94} roughness={0.16} />
            </mesh>
            {/* Glowing uplight strip on Golden Room pillars */}
            {isGold && (
              <mesh position={[-Math.cos(a) * 0.62, wallHeight / 2 - 0.2, -Math.sin(a) * 0.62]}>
                <boxGeometry args={[0.09, wallHeight - 2.4, 0.09]} />
                <meshBasicMaterial color="#fff0b8" transparent opacity={0.65} toneMapped={false} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Luminous Overhead Oculus Halo */}
      <mesh position={[0, wallHeight - 0.65, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[isGold ? 6.8 : 3.8, isGold ? 0.18 : 0.08, 16, 64]} />
        <meshStandardMaterial
          color={room.theme.arch}
          emissive={room.theme.accent}
          emissiveIntensity={isGold ? 2.1 : 1.25}
          metalness={0.94}
          roughness={0.14}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, wallHeight - 0.55, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[isGold ? 6.7 : 3.75, 48]} />
        <meshBasicMaterial
          color={isGold ? '#fff2c2' : room.theme.ambientLight}
          transparent
          opacity={isGold ? 0.72 : room.doorStyle === 'celestial-compass' ? 0.16 : 0.32}
          toneMapped={false}
        />
      </mesh>

      {/* Floor Gold Inlay Rings */}
      <mesh position={[0, 0.018, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[isGold ? 4.4 : 2.1, isGold ? 4.65 : 2.2, 64]} />
        <meshStandardMaterial
          color={room.theme.arch}
          emissive={room.theme.accent}
          emissiveIntensity={isGold ? 1.4 : 0.65}
          metalness={0.95}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0.018, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[isGold ? 11.4 : 6.1, isGold ? 11.6 : 6.18, 64]} />
        <meshStandardMaterial color={room.theme.arch} metalness={0.94} roughness={0.2} />
      </mesh>

      {/* ================================================================
          ROOM-SPECIFIC ARCHITECTURAL SCULPTURE / CENTERPIECE
         ================================================================ */}
      {isGold && (
        // TOP FLOOR: HUGE GRAND GOLDEN SANCTUARY (clear unobstructed view — spotlight beam removed!)
        <group position={[0, 0, -0.5]}>
          {/* Elevated solid gold sanctuary dais */}
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[3.9, 4.3, 0.5, 64]} />
            <meshStandardMaterial color="#e0aa36" emissive="#9c6a12" emissiveIntensity={0.22} metalness={0.94} roughness={0.14} />
          </mesh>
          {/* Floating sculpted golden heart high near dome oculus */}
          <group position={[0, 10.6, -1.5]}>
            <mesh ref={goldenHeartRef} geometry={goldenHeartGeom}>
              <meshPhysicalMaterial
                color="#ffd86b"
                emissive="#ffba3b"
                emissiveIntensity={1.25}
                metalness={0.92}
                roughness={0.08}
                clearcoat={1}
              />
            </mesh>
          </group>
          <group ref={ringsRef} position={[0, 10.6, -1.5]}>
            <mesh>
              <torusGeometry args={[3.4, 0.055, 16, 84]} />
              <meshStandardMaterial color="#fff0b5" emissive="#ffca4b" emissiveIntensity={1.2} metalness={0.98} />
            </mesh>
            <mesh>
              <torusGeometry args={[4.5, 0.036, 16, 84]} />
              <meshStandardMaterial color="#ffe082" emissive="#ffba3b" emissiveIntensity={0.9} metalness={0.95} />
            </mesh>
          </group>
        </group>
      )}

      {room.doorStyle === 'blush-arch' && (
        <group position={[0, 0, -0.5]}>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[2.0, 2.15, 0.36, 48]} />
            <meshStandardMaterial color="#e6c3a8" metalness={0.65} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.37, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.82, 48]} />
            <meshPhysicalMaterial color="#ffbfd0" roughness={0.08} metalness={0.18} clearcoat={1} />
          </mesh>
          {[0, 1.3, 2.8, 4.1, 5.2].map((a, i) => (
            <mesh key={i} position={[Math.cos(a) * 1.1, 0.45, Math.sin(a) * 1.1]}>
              <sphereGeometry args={[0.085, 16, 16]} />
              <meshBasicMaterial color="#ffe5cc" toneMapped={false} />
            </mesh>
          ))}
        </group>
      )}

      {room.doorStyle === 'sunlit-baroque' && (
        <group position={[0, 0, -0.5]}>
          <group ref={heroGroupRef}>
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i / 8) * Math.PI * 2;
              return (
                <mesh key={i} position={[Math.cos(a) * 4.2, 6.2, Math.sin(a) * 4.2]}>
                  <sphereGeometry args={[0.16, 16, 16]} />
                  <meshStandardMaterial
                    color="#ffd996"
                    emissive="#ffae5c"
                    emissiveIntensity={1.25}
                  />
                </mesh>
              );
            })}
          </group>
        </group>
      )}

      {room.doorStyle === 'celestial-compass' && (
        <group ref={ringsRef} position={[0, 6.4, -0.5]}>
          <mesh>
            <torusGeometry args={[2.3, 0.04, 14, 72]} />
            <meshStandardMaterial color="#d7a278" emissive="#6bc7ea" emissiveIntensity={0.45} metalness={0.94} roughness={0.18} />
          </mesh>
          <mesh>
            <torusGeometry args={[1.65, 0.032, 14, 72]} />
            <meshStandardMaterial color="#e0b084" metalness={0.95} roughness={0.16} />
          </mesh>
          <mesh>
            <torusGeometry args={[1.1, 0.025, 14, 64]} />
            <meshStandardMaterial color="#9ce2ff" emissive="#62bce6" emissiveIntensity={1.2} toneMapped={false} />
          </mesh>
        </group>
      )}

      {room.doorStyle === 'velvet-cathedral' && (
        <group ref={candlesRef} position={[0, 0, -0.5]}>
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const rad = 2.6 + (i % 3) * 0.9;
            const h = 0.65 + (i % 4) * 0.25;
            const y = 0.5 + (i % 3) * 0.45;
            return (
              <group key={i} position={[Math.cos(a) * rad, y, Math.sin(a) * rad]}>
                <mesh>
                  <cylinderGeometry args={[0.055, 0.06, h, 12]} />
                  <meshStandardMaterial color="#f5e6d8" roughness={0.5} />
                </mesh>
                <mesh position={[0, h / 2 + 0.12, 0]}>
                  <sphereGeometry args={[0.055, 10, 10]} />
                  <meshBasicMaterial color="#ffc46b" toneMapped={false} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {room.doorStyle === 'pearl-sanctuary' && (
        <group ref={ringsRef} position={[0, 5.8, -0.5]}>
          <mesh>
            <torusGeometry args={[2.6, 0.036, 16, 84]} />
            <meshStandardMaterial color="#e8d8ff" emissive="#c9a6ff" emissiveIntensity={1.25} toneMapped={false} />
          </mesh>
          <mesh>
            <torusGeometry args={[1.9, 0.028, 16, 84]} />
            <meshStandardMaterial color="#ffe4bd" emissive="#ffcf96" emissiveIntensity={1.15} toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* Floating Realistic Framed Photographs & Video Memories */}
      {framePlacements.map((p, idx) => {
        const frameScale = isGold ? (isMegaGallery ? 1.06 : 1.28) : 1;
        return (
          <group key={p.memory.id} scale={frameScale}>
            <FloatingMemoryFrame
              memory={p.memory}
              theme={room.theme}
              position={[
                p.position[0] / frameScale,
                p.position[1] / frameScale,
                p.position[2] / frameScale,
              ]}
              rotation={p.rotation}
              index={idx}
              compact={isLargeGallery}
              onSelect={onSelectMemory}
              onHover={onHoverMemory}
            />
          </group>
        );
      })}

      {/* Room Atmospheric Floating Particles */}
      <ParticlesField
        count={isMobile ? 200 : isGold ? 640 : 380}
        spread={[roomRadius * 1.45, wallHeight * 0.9, roomRadius * 1.45]}
        center={[0, wallHeight * 0.45, -0.5]}
        colorA={room.theme.particlePrimary}
        colorB={room.theme.particleSecondary}
        colorC="#ffffff"
        size={isGold ? 0.2 : 0.14}
        speed={0.22}
        opacity={0.82}
        rise
      />
    </group>
  );
}
