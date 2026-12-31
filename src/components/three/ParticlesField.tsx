import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createBokehTexture } from '../../three/textures';

interface ParticlesFieldProps {
  count?: number;
  spread?: [number, number, number];
  center?: [number, number, number];
  colorA?: string;
  colorB?: string;
  colorC?: string;
  size?: number;
  speed?: number;
  opacity?: number;
  rise?: boolean;
}

export function ParticlesField({
  count = 420,
  spread = [18, 12, 18],
  center = [0, 0, 0],
  colorA = '#ff4f79',
  colorB = '#ffadc2',
  colorC = '#ffd29d',
  size = 0.16,
  speed = 0.25,
  opacity = 0.78,
  rise = false,
}: ParticlesFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const bokehTex = useMemo(() => createBokehTexture(), []);

  const { positions, colors, seeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sd = new Float32Array(count * 2);
    const cA = new THREE.Color(colorA);
    const cB = new THREE.Color(colorB);
    const cC = new THREE.Color(colorC);

    for (let i = 0; i < count; i++) {
      pos[i * 3 + 0] = (Math.random() - 0.5) * spread[0] + center[0];
      pos[i * 3 + 1] = (Math.random() - 0.5) * spread[1] + center[1];
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread[2] + center[2];

      const pick = Math.random();
      const mixed =
        pick < 0.45
          ? cA.clone().lerp(cB, Math.random())
          : cB.clone().lerp(cC, Math.random());
      col[i * 3 + 0] = mixed.r;
      col[i * 3 + 1] = mixed.g;
      col[i * 3 + 2] = mixed.b;

      sd[i * 2 + 0] = Math.random() * Math.PI * 2;
      sd[i * 2 + 1] = 0.35 + Math.random() * 0.9;
    }

    return { positions: pos, colors: col, seeds: sd };
  }, [count, spread[0], spread[1], spread[2], center[0], center[1], center[2], colorA, colorB, colorC]);

  const basePositions = useMemo(() => new Float32Array(positions), [positions]);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const t = state.clock.elapsedTime;
    const attr = pts.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const halfY = spread[1] * 0.5;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const phase = seeds[i * 2];
      const rate = seeds[i * 2 + 1];

      if (rise) {
        arr[i3 + 1] += delta * speed * 0.85 * rate;
        if (arr[i3 + 1] > center[1] + halfY) {
          arr[i3 + 1] = center[1] - halfY;
        }
        arr[i3 + 0] = basePositions[i3 + 0] + Math.sin(t * 0.35 * rate + phase) * 0.32;
        arr[i3 + 2] = basePositions[i3 + 2] + Math.cos(t * 0.28 * rate + phase) * 0.32;
      } else {
        arr[i3 + 0] = basePositions[i3 + 0] + Math.sin(t * speed * rate + phase) * 0.36;
        arr[i3 + 1] = basePositions[i3 + 1] + Math.cos(t * speed * 0.8 * rate + phase) * 0.28;
        arr[i3 + 2] = basePositions[i3 + 2] + Math.sin(t * speed * 0.65 * rate + phase * 1.4) * 0.32;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={size}
        map={bokehTex}
        vertexColors
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}
