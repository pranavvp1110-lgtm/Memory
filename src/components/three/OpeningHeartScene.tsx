import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createHeartOutlineCurve,
  createSculptedHeartGeometry,
} from '../../three/heartGeometry';
import { createRadialGlowTexture } from '../../three/textures';
import { ParticlesField } from './ParticlesField';

interface OpeningHeartSceneProps {
  /** 0..1 intensity driven when user clicks YES and heart flares brightly */
  igniteProgress: number;
  /** Subtle reveal progress on mount (0..1) */
  reveal: boolean;
  /** Extra scale factor driven by journey camera plunge */
  surge?: number;
}

const FRESNEL_VERTEX = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRESNEL_FRAGMENT = /* glsl */ `
  uniform vec3 uColorInner;
  uniform vec3 uColorRim;
  uniform float uPulse;
  uniform float uOpacity;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    float ndv = clamp(dot(normalize(vNormalWorld), normalize(vViewDir)), 0.0, 1.0);
    float rim = pow(1.0 - ndv, 2.35);
    float core = pow(ndv, 1.6);
    vec3 col = mix(uColorInner, uColorRim, rim * 0.92) * (0.65 + uPulse * 0.7 + core * 0.25);
    float alpha = clamp((rim * 0.9 + core * 0.24) * uOpacity, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

function computeLubDub(timeSec: number, bpm = 62.5): number {
  const period = 60 / bpm;
  const p = (timeSec % period) / period;
  const lub = Math.exp(-Math.pow((p - 0.14) / 0.055, 2));
  const dub = 0.65 * Math.exp(-Math.pow((p - 0.36) / 0.048, 2));
  return lub + dub;
}

export function OpeningHeartScene({ igniteProgress, reveal, surge = 0 }: OpeningHeartSceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const heartRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const filigreeRef = useRef<THREE.Mesh>(null);
  const glowSpriteRef = useRef<THREE.Sprite>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const revealValue = useRef(0);
  const { pointer } = useThree();

  const heartGeom = useMemo(() => createSculptedHeartGeometry(96, 44, 0.095, 0.56), []);
  const coreGeom = useMemo(() => createSculptedHeartGeometry(64, 30, 0.068, 0.52), []);
  const filigreeGeom = useMemo(() => {
    const curve = createHeartOutlineCurve(0.118);
    return new THREE.TubeGeometry(curve, 128, 0.016, 12, true);
  }, []);
  const glowTex = useMemo(
    () => createRadialGlowTexture('rgba(255, 200, 185, 0.95)', 'rgba(225, 42, 85, 0.42)'),
    []
  );

  const fresnelMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: FRESNEL_VERTEX,
        fragmentShader: FRESNEL_FRAGMENT,
        uniforms: {
          uColorInner: { value: new THREE.Color('#8f1030') },
          uColorRim: { value: new THREE.Color('#ffbfd0') },
          uPulse: { value: 0.2 },
          uOpacity: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const targetReveal = reveal ? 1 : 0;
    revealValue.current = THREE.MathUtils.lerp(revealValue.current, targetReveal, Math.min(1, delta * 0.9));

    const bpm = THREE.MathUtils.lerp(62.5, 98, igniteProgress);
    const beat = computeLubDub(t, bpm);
    const r = revealValue.current;

    if (rootRef.current) {
      // Gentle cinematic cursor parallax
      const targetRotY = pointer.x * 0.22 * (1 - surge);
      const targetRotX = -pointer.y * 0.14 * (1 - surge);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, delta * 2.2);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, delta * 2.2);
      rootRef.current.position.y = Math.sin(t * 0.65) * 0.14 * (1 - surge) + 0.35;
    }

    if (heartRef.current) {
      const pulseScale = 1 + beat * (0.068 + igniteProgress * 0.08) + igniteProgress * 0.18 + surge * 1.4;
      const baseScale = THREE.MathUtils.lerp(0.65, 1.0, r) * pulseScale;
      heartRef.current.scale.setScalar(baseScale);
      heartRef.current.rotation.y = Math.sin(t * 0.42) * 0.22;
      heartRef.current.rotation.z = Math.sin(t * 0.28) * 0.035;
    }

    fresnelMaterial.uniforms.uPulse.value = beat * 0.7 + igniteProgress * 1.6 + surge * 2.2;
    fresnelMaterial.uniforms.uOpacity.value = r * (0.95 + igniteProgress * 0.4);

    if (ringARef.current) {
      ringARef.current.rotation.z = t * 0.18;
      ringARef.current.rotation.x = Math.PI * 0.42 + Math.sin(t * 0.3) * 0.12;
      ringARef.current.scale.setScalar(THREE.MathUtils.lerp(0.7, 1.0 + surge * 1.8, r));
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z = -t * 0.13;
      ringBRef.current.rotation.y = Math.PI * 0.24 + Math.cos(t * 0.25) * 0.18;
      ringBRef.current.scale.setScalar(THREE.MathUtils.lerp(0.7, 1.08 + surge * 2.1, r));
    }
    if (filigreeRef.current) {
      filigreeRef.current.rotation.y = t * 0.14;
      filigreeRef.current.scale.setScalar(1 + beat * 0.045 + igniteProgress * 0.15 + surge * 1.2);
    }

    if (glowSpriteRef.current) {
      const mat = glowSpriteRef.current.material as THREE.SpriteMaterial;
      mat.opacity = r * (0.38 + beat * 0.26 + igniteProgress * 0.42 + surge * 0.55);
      const gs = 6.2 + beat * 1.4 + igniteProgress * 3.2 + surge * 8.0;
      glowSpriteRef.current.scale.set(gs, gs, 1);
    }

    if (coreLightRef.current) {
      coreLightRef.current.intensity = r * (4.5 + beat * 5.2 + igniteProgress * 14 + surge * 26);
    }
  });

  return (
    <group>
      <color attach="background" args={['#050103']} />
      <fogExp2 attach="fog" args={['#090205', 0.042]} />

      {/* Dramatic moody studio lighting for sculpted glass/ruby specular highlights */}
      <ambientLight intensity={0.18} color="#ffd0dc" />
      <directionalLight position={[5, 6, 7]} intensity={2.1} color="#ffe3cf" />
      <directionalLight position={[-6, -2, 4]} intensity={1.3} color="#ff5c8a" />
      <directionalLight position={[0, 3, -6]} intensity={2.4} color="#ff99b8" />

      <group ref={rootRef}>
        {/* Atmospheric ruby halo behind the heart */}
        <sprite ref={glowSpriteRef} position={[0, 0, -0.8]}>
          <spriteMaterial
            map={glowTex}
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>

        <pointLight
          ref={coreLightRef}
          position={[0, 0.1, 0.8]}
          color="#ff5e82"
          distance={14}
          decay={1.8}
          intensity={0}
        />

        {/* Sculpted Hero Heart */}
        <group ref={heartRef}>
          {/* Inner glowing molten ruby-gold core */}
          <mesh geometry={coreGeom}>
            <meshStandardMaterial
              color="#ff2e5c"
              emissive="#ff4770"
              emissiveIntensity={1.65 + igniteProgress * 2.8 + surge * 3.8}
              roughness={0.28}
              metalness={0.25}
              toneMapped={false}
            />
          </mesh>

          {/* Outer sculpted translucent crimson obsidian crystal shell */}
          <mesh geometry={heartGeom}>
            <meshPhysicalMaterial
              color="#5c081f"
              emissive="#9a0c32"
              emissiveIntensity={0.35 + igniteProgress * 1.1}
              roughness={0.12}
              metalness={0.18}
              clearcoat={1}
              clearcoatRoughness={0.08}
              reflectivity={1}
              transparent
              opacity={0.78}
              envMapIntensity={1.6}
            />
          </mesh>

          {/* Luminous Fresnel rim aura shell */}
          <mesh geometry={heartGeom} scale={1.018} material={fresnelMaterial} />

          {/* Tiny golden spark core inside */}
          <mesh scale={0.28 + igniteProgress * 0.25}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshBasicMaterial
              color="#ffe6c4"
              transparent
              opacity={0.75 + igniteProgress * 0.25}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Delicate floating rose-gold filigree heart halo */}
        <mesh ref={filigreeRef} geometry={filigreeGeom}>
          <meshStandardMaterial
            color="#e7be9a"
            emissive="#ff9cb0"
            emissiveIntensity={0.35 + igniteProgress * 1.2}
            metalness={0.95}
            roughness={0.18}
          />
        </mesh>

        {/* Fine architectural orbital rings framing the heart like fine jewelry */}
        <mesh ref={ringARef}>
          <torusGeometry args={[2.55, 0.011, 16, 128]} />
          <meshStandardMaterial
            color="#f0c8a8"
            emissive="#f5a2b5"
            emissiveIntensity={0.55 + igniteProgress * 1.2}
            metalness={0.95}
            roughness={0.16}
          />
        </mesh>

        <mesh ref={ringBRef}>
          <torusGeometry args={[3.05, 0.007, 12, 128]} />
          <meshStandardMaterial
            color="#ff9ab5"
            emissive="#ff6b92"
            emissiveIntensity={0.6 + igniteProgress * 1.4}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Subtle floating red, pink & champagne bokeh particles */}
      <ParticlesField
        count={360}
        spread={[18, 12, 14]}
        center={[0, 0.4, -1.5]}
        colorA="#e62e5b"
        colorB="#ff9eb8"
        colorC="#ffd8ab"
        size={0.18}
        speed={0.22}
        opacity={0.78}
        rise
      />
    </group>
  );
}
