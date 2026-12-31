import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createBokehTexture } from '../../three/textures';

interface JourneyTunnelSceneProps {
  /** 0..1 normalized progress through the glowing vortex tunnel */
  progress: number;
}

const TUNNEL_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TUNNEL_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  varying vec2 vUv;

  void main() {
    float angle = vUv.x * 6.2831853;
    float zFlow = vUv.y * 8.0 - uTime * 3.8;

    float rib1 = pow(0.5 + 0.5 * sin(angle * 7.0 + sin(zFlow * 0.7) * 2.2), 3.0);
    float rib2 = pow(0.5 + 0.5 * sin(angle * 5.0 - zFlow * 1.15), 4.0);
    float shimmer = 0.5 + 0.5 * sin(zFlow * 2.6 + angle * 3.0);

    vec3 deepRuby = vec3(0.28, 0.02, 0.09);
    vec3 crimson = vec3(0.92, 0.16, 0.36);
    vec3 rose = vec3(1.0, 0.62, 0.76);
    vec3 gold = vec3(1.0, 0.86, 0.58);

    vec3 col = deepRuby;
    col = mix(col, crimson, rib1 * 0.9);
    col = mix(col, rose, rib2 * 0.75 * shimmer);
    col = mix(col, gold, pow(rib1 * rib2, 0.85) * (0.65 + uProgress * 0.85));

    // Brighten dramatically toward the destination end
    float endGlow = smoothstep(0.55, 1.0, vUv.y) * (0.5 + uProgress * 1.2);
    col += vec3(1.0, 0.85, 0.72) * endGlow;

    gl_FragColor = vec4(col, 0.92);
  }
`;

export function JourneyTunnelScene({ progress }: JourneyTunnelSceneProps) {
  const particlesRef = useRef<THREE.Points>(null);
  const ringsRef = useRef<THREE.Group>(null);
  const bokehTex = useMemo(() => createBokehTexture(), []);

  const tunnelMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: TUNNEL_VERTEX,
        fragmentShader: TUNNEL_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uProgress: { value: 0 },
        },
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  const count = 1200;
  const { positions, colors, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const c1 = new THREE.Color('#ff3366');
    const c2 = new THREE.Color('#ffa8c2');
    const c3 = new THREE.Color('#ffd991');

    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const rad = 1.4 + Math.random() * 6.5;
      pos[i * 3 + 0] = Math.cos(a) * rad;
      pos[i * 3 + 1] = Math.sin(a) * rad;
      pos[i * 3 + 2] = -Math.random() * 68 + 8;

      const r = Math.random();
      const mixed = r < 0.38 ? c1 : r < 0.72 ? c2 : c3;
      col[i * 3 + 0] = mixed.r;
      col[i * 3 + 1] = mixed.g;
      col[i * 3 + 2] = mixed.b;
      spd[i] = 18 + Math.random() * 24;
    }
    return { positions: pos, colors: col, speeds: spd };
  }, []);

  useFrame((state, delta) => {
    tunnelMat.uniforms.uTime.value = state.clock.elapsedTime;
    tunnelMat.uniforms.uProgress.value = progress;

    const pts = particlesRef.current;
    if (pts) {
      const attr = pts.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const boost = 1 + progress * 1.4;
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        arr[i3 + 2] += speeds[i] * boost * delta;
        if (arr[i3 + 2] > 9) {
          arr[i3 + 2] = -58 - Math.random() * 10;
        }
      }
      attr.needsUpdate = true;
    }

    if (ringsRef.current) {
      ringsRef.current.children.forEach((child, idx) => {
        child.position.z += delta * (19 + progress * 16);
        if (child.position.z > 8) {
          child.position.z -= 56;
        }
        child.rotation.z = state.clock.elapsedTime * (0.35 + (idx % 3) * 0.14);
      });
    }
  });

  return (
    <group>
      <color attach="background" args={['#120309']} />
      <fogExp2 attach="fog" args={['#240712', 0.025]} />
      <ambientLight intensity={0.6} color="#ffccd9" />

      {/* Organic curved swirling light tunnel */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -24]} material={tunnelMat}>
        <cylinderGeometry args={[6.8, 4.8, 68, 48, 32, true]} />
      </mesh>

      {/* Luminous gold and rose portal rings rushing past */}
      <group ref={ringsRef}>
        {Array.from({ length: 14 }).map((_, i) => (
          <mesh key={i} position={[0, 0, -i * 4 - 2]}>
            <torusGeometry args={[3.1 + (i % 3) * 0.7, 0.032, 12, 64]} />
            <meshBasicMaterial
              color={i % 3 === 0 ? '#ffd89e' : i % 2 === 0 ? '#ff9eb8' : '#ff4772'}
              transparent
              opacity={0.78}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* Streaming glowing particles rushing past the camera */}
      <points ref={particlesRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
          <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          size={0.42}
          map={bokehTex}
          vertexColors
          transparent
          opacity={0.95}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      {/* Warm golden-white destination glow waiting at the end of the tunnel */}
      <mesh position={[0, 0, -48]}>
        <sphereGeometry args={[3.6 + progress * 4.5, 24, 24]} />
        <meshBasicMaterial color="#fff0dc" transparent opacity={0.85} toneMapped={false} />
      </mesh>
    </group>
  );
}
