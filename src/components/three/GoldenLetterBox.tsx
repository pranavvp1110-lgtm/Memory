import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FLOOR_HEIGHT } from '../../data/memories';

interface GoldenLetterBoxProps {
  onOpen: () => void;
  onHover?: (hovered: boolean) => void;
}

export function GoldenLetterBox({ onOpen, onHover }: GoldenLetterBoxProps) {
  const [hovered, setHovered] = useState(false);
  const envelopeRef = useRef<THREE.Group>(null);
  const sealRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  const plaqueTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 148;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const grad = ctx.createLinearGradient(0, 0, 512, 148);
    grad.addColorStop(0, 'rgba(34, 20, 4, 0.86)');
    grad.addColorStop(0.5, 'rgba(64, 40, 8, 0.92)');
    grad.addColorStop(1, 'rgba(34, 20, 4, 0.86)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(12, 12, 488, 124, 22);
    ctx.fill();

    ctx.strokeStyle = '#ffd86b';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe08a';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('LETTER BOX', 256, 52);

    ctx.fillStyle = '#fff8e0';
    ctx.font = '400 38px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('For Arpita ♥', 256, 98);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (envelopeRef.current) {
      envelopeRef.current.position.y = 2.38 + Math.sin(t * 2.1) * 0.09 + (hovered ? 0.14 : 0);
      envelopeRef.current.rotation.y = Math.sin(t * 0.9) * 0.12;
      envelopeRef.current.rotation.z = Math.sin(t * 1.4) * 0.04;
    }
    if (sealRef.current) {
      const s = 1 + Math.sin(t * 3.2) * 0.08;
      sealRef.current.scale.setScalar(hovered ? s * 1.15 : s);
    }
    if (lightRef.current) {
      const target = hovered ? 14 : 7.5 + Math.sin(t * 2) * 1.2;
      lightRef.current.intensity = THREE.MathUtils.lerp(lightRef.current.intensity, target, delta * 5);
    }
  });

  return (
    <group
      position={[7.6, FLOOR_HEIGHT * 3, -10.8]}
      rotation={[0, -0.45, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
        onHover?.(true);
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'default';
        onHover?.(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
    >
      {/* Gleaming Marble & Gold Stepped Base */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[1.05, 1.22, 0.24, 32]} />
        <meshStandardMaterial color="#b8872c" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.88, 0]}>
        <cylinderGeometry args={[0.36, 0.44, 1.32, 24]} />
        <meshStandardMaterial
          color="#f2c95e"
          emissive="#a67214"
          emissiveIntensity={0.18}
          metalness={0.94}
          roughness={0.16}
        />
      </mesh>
      <mesh position={[0, 1.56, 0]}>
        <cylinderGeometry args={[0.88, 0.62, 0.16, 32]} />
        <meshStandardMaterial color="#ffe085" metalness={0.96} roughness={0.14} />
      </mesh>

      {/* Heirloom Royal Gold & Velvet Letter Chest Body */}
      <mesh position={[0, 1.98, 0]}>
        <boxGeometry args={[1.46, 0.72, 1.02]} />
        <meshStandardMaterial
          color="#e0a932"
          emissive="#966310"
          emissiveIntensity={hovered ? 0.42 : 0.22}
          metalness={0.92}
          roughness={0.16}
        />
      </mesh>

      {/* Velvet Crimson Recessed Front Panel */}
      <mesh position={[0, 1.98, 0.52]}>
        <boxGeometry args={[1.18, 0.48, 0.04]} />
        <meshStandardMaterial color="#7a1530" roughness={0.55} metalness={0.2} />
      </mesh>

      {/* Gold Border Trim Frame */}
      <mesh position={[0, 2.34, 0]}>
        <boxGeometry args={[1.56, 0.09, 1.1]} />
        <meshStandardMaterial color="#ffe599" metalness={0.96} roughness={0.12} />
      </mesh>

      {/* Glowing Crimson Heart Seal Emblem on Front */}
      <mesh ref={sealRef} position={[0, 1.98, 0.55]}>
        <sphereGeometry args={[0.14, 18, 18]} />
        <meshStandardMaterial
          color="#ff4d79"
          emissive="#ff7096"
          emissiveIntensity={hovered ? 1.8 : 1.05}
          roughness={0.2}
        />
      </mesh>

      {/* Floating Glowing Parchment Envelope Peeking Out of the Top */}
      <group ref={envelopeRef} position={[0, 2.38, 0]}>
        <mesh rotation={[0.14, 0, 0]}>
          <boxGeometry args={[1.08, 0.68, 0.05]} />
          <meshStandardMaterial
            color="#fff6e0"
            emissive="#ffdf9c"
            emissiveIntensity={hovered ? 0.75 : 0.38}
            roughness={0.38}
          />
        </mesh>
        {/* Envelope crimson wax dot */}
        <mesh position={[0, 0.02, 0.036]}>
          <circleGeometry args={[0.09, 20]} />
          <meshBasicMaterial color="#d92d57" />
        </mesh>
        {/* Subtle gold trim outline */}
        <mesh position={[0, 0.35, 0.005]} rotation={[0.14, 0, 0]}>
          <boxGeometry args={[1.1, 0.025, 0.055]} />
          <meshBasicMaterial color="#ffd86b" />
        </mesh>
      </group>

      {/* Floating "Letter Box — For Arpita ♥" Plaque */}
      <mesh position={[0, 3.38, 0.1]}>
        <planeGeometry args={[2.15, 0.62]} />
        <meshBasicMaterial map={plaqueTex} transparent depthWrite={false} />
      </mesh>

      {/* Soft Inviting Golden Glow */}
      <pointLight
        ref={lightRef}
        position={[0, 2.6, 1.1]}
        color="#ffd86b"
        distance={10}
        decay={1.8}
        intensity={7.5}
      />
    </group>
  );
}
