import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MemoryItem, RoomTheme } from '../../types';
import { createPlaceholderPhotoTexture } from '../../three/textures';

// Throttle concurrent offscreen <video> thumbnail captures so large rooms
// (e.g., 50+ clips in the Golden Room) don't exhaust browser media decoders.
const MAX_CONCURRENT_VIDEO_THUMBS = 3;
let activeVideoThumbJobs = 0;
const videoThumbQueue: Array<() => void> = [];

function enqueueVideoThumb(start: () => void): () => void {
  let cancelled = false;
  const run = () => {
    if (cancelled) return;
    activeVideoThumbJobs++;
    start();
  };
  if (activeVideoThumbJobs < MAX_CONCURRENT_VIDEO_THUMBS) {
    run();
  } else {
    videoThumbQueue.push(run);
  }
  return () => {
    cancelled = true;
    const idx = videoThumbQueue.indexOf(run);
    if (idx !== -1) videoThumbQueue.splice(idx, 1);
  };
}

function releaseVideoThumbSlot(): void {
  activeVideoThumbJobs = Math.max(0, activeVideoThumbJobs - 1);
  const next = videoThumbQueue.shift();
  if (next) next();
}

interface FloatingMemoryFrameProps {
  memory: MemoryItem;
  theme: RoomTheme;
  position: [number, number, number];
  rotation: [number, number, number];
  index: number;
  compact?: boolean;
  onSelect: (memory: MemoryItem, worldPos: THREE.Vector3) => void;
  onHover?: (memory: MemoryItem | null) => void;
}

export function FloatingMemoryFrame({
  memory,
  theme,
  position,
  rotation,
  index,
  compact = false,
  onSelect,
  onHover,
}: FloatingMemoryFrameProps) {
  const groupRef = useRef<THREE.Group>(null);
  const glowMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const playRingRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [detectedAspect, setDetectedAspect] = useState<number>(memory.aspect ?? 0.75);

  const fallbackTex = useMemo(
    () =>
      createPlaceholderPhotoTexture(
        memory.type === 'video' ? 'Video Memory' : memory.title,
        memory.type === 'video' ? 'Click to play' : memory.date,
        theme.accent,
        theme.wall
      ),
    [memory.type, memory.title, memory.date, theme.accent, theme.wall]
  );

  // Load real photo texture OR capture actual preview frame from MP4 video
  useEffect(() => {
    let active = true;
    let createdTex: THREE.Texture | null = null;
    let videoEl: HTMLVideoElement | null = null;

    if (memory.type === 'video' && !memory.poster) {
      let slotHeld = false;
      let settled = false;

      const releaseSlot = () => {
        if (slotHeld) {
          slotHeld = false;
          releaseVideoThumbSlot();
        }
      };

      const cleanupVideo = () => {
        if (videoEl) {
          videoEl.pause();
          videoEl.removeAttribute('src');
          videoEl.load();
          videoEl = null;
        }
      };

      const cancelQueue = enqueueVideoThumb(() => {
        slotHeld = true;
        if (!active) {
          releaseSlot();
          return;
        }

        videoEl = document.createElement('video');
        videoEl.src = memory.src;
        videoEl.muted = true;
        videoEl.playsInline = true;
        videoEl.preload = 'metadata';
        videoEl.crossOrigin = 'anonymous';

        const timeoutId = window.setTimeout(() => {
          if (!settled) {
            settled = true;
            if (active) setTexture(fallbackTex);
            cleanupVideo();
            releaseSlot();
          }
        }, 12000);

        const finish = (cb?: () => void) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timeoutId);
          cb?.();
          cleanupVideo();
          releaseSlot();
        };

        const captureFrame = () => {
          if (!active || !videoEl || videoEl.videoWidth === 0 || videoEl.videoHeight === 0) {
            finish();
            return;
          }
          try {
            const maxDim = 512;
            const vw = videoEl.videoWidth;
            const vh = videoEl.videoHeight;
            const scale = Math.min(1, maxDim / Math.max(vw, vh));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(2, Math.round(vw * scale));
            canvas.height = Math.max(2, Math.round(vh * scale));
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              finish();
              return;
            }
            ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);

            const tex = new THREE.CanvasTexture(canvas);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = 4;
            tex.needsUpdate = true;
            createdTex = tex;
            finish(() => {
              setDetectedAspect(vw / vh);
              setTexture(tex);
            });
          } catch {
            finish(() => {
              if (active) setTexture(fallbackTex);
            });
          }
        };

        const onLoadedMeta = () => {
          if (!active || !videoEl) {
            finish();
            return;
          }
          const seekTime = Math.min(0.25, Math.max(0.05, (videoEl.duration || 1) * 0.1));
          videoEl.currentTime = seekTime;
        };

        videoEl.addEventListener('loadedmetadata', onLoadedMeta, { once: true });
        videoEl.addEventListener('seeked', captureFrame, { once: true });
        videoEl.addEventListener(
          'loadeddata',
          () => {
            if (!createdTex && videoEl && videoEl.readyState >= 2) {
              window.setTimeout(() => {
                if (active && !createdTex && !settled) captureFrame();
              }, 350);
            }
          },
          { once: true }
        );
        videoEl.addEventListener(
          'error',
          () => {
            finish(() => {
              if (active) setTexture(fallbackTex);
            });
          },
          { once: true }
        );
        videoEl.load();
      });

      return () => {
        active = false;
        cancelQueue();
        if (!settled) {
          settled = true;
          cleanupVideo();
          releaseSlot();
        }
        createdTex?.dispose();
      };
    }

    const loader = new THREE.TextureLoader();
    const imgUrl = memory.type === 'video' ? memory.poster || memory.src : memory.src;
    if (!imgUrl || imgUrl.endsWith('.mp4') || imgUrl.endsWith('.webm')) {
      setTexture(fallbackTex);
      return;
    }

    loader.load(
      imgUrl,
      (loaded) => {
        if (!active) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.anisotropy = 4;
        const img = loaded.image as HTMLImageElement | undefined;
        if (img && img.width && img.height) {
          setDetectedAspect(img.width / img.height);
        }
        createdTex = loaded;
        setTexture(loaded);
      },
      undefined,
      () => {
        if (active) setTexture(fallbackTex);
      }
    );

    return () => {
      active = false;
      createdTex?.dispose();
    };
  }, [memory.src, memory.poster, memory.type, fallbackTex]);

  const titleLabelTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 120;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 640, 120);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 245, 240, 0.94)';
    ctx.font = '400 34px "Cormorant Garamond", Georgia, serif';
    const cleanTitle = memory.title.length > 26 ? `${memory.title.slice(0, 25)}…` : memory.title;
    ctx.fillText(cleanTitle, 320, 48);
    ctx.fillStyle = theme.accent;
    ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      memory.type === 'video' ? `VIDEO  •  ${memory.date.toUpperCase()}` : memory.date.toUpperCase(),
      320,
      86
    );
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [memory.title, memory.date, memory.type, theme.accent]);

  // Fit naturally inside clean museum frame bounds without cropping or stretching!
  const aspect = THREE.MathUtils.clamp(detectedAspect, 0.42, 2.2);
  const maxSide = compact ? 2.55 : 3.05;
  const imgW = aspect >= 1 ? maxSide : maxSide * aspect;
  const imgH = aspect >= 1 ? maxSide / aspect : maxSide;
  const matPad = compact ? 0.16 : 0.22;
  const frameDepth = 0.14;
  const totalW = imgW + matPad * 2 + 0.14;
  const totalH = imgH + matPad * 2 + 0.14;

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const g = groupRef.current;
    if (g) {
      g.position.y = position[1] + Math.sin(t * 0.72 + index * 1.15) * 0.09;
      const targetScale = hovered ? 1.055 : 1.0;
      const s = THREE.MathUtils.lerp(g.scale.x, targetScale, delta * 5);
      g.scale.setScalar(s);
    }
    if (glowMatRef.current) {
      glowMatRef.current.opacity = THREE.MathUtils.lerp(
        glowMatRef.current.opacity,
        hovered ? 0.85 : 0.22,
        delta * 5
      );
    }
    if (playRingRef.current) {
      playRingRef.current.rotation.z = t * 0.45;
      const pScale = 1 + Math.sin(t * 2.4) * 0.06;
      playRingRef.current.scale.setScalar(hovered ? pScale * 1.14 : pScale);
    }
  });

  const lastPointerDown = useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (e: { clientX?: number; clientY?: number; nativeEvent?: PointerEvent }) => {
    const cx = e.nativeEvent?.clientX ?? e.clientX ?? 0;
    const cy = e.nativeEvent?.clientY ?? e.clientY ?? 0;
    lastPointerDown.current = { x: cx, y: cy };
  };

  const handleClick = (e: {
    stopPropagation: () => void;
    delta?: number;
    nativeEvent?: MouseEvent | PointerEvent;
  }) => {
    e.stopPropagation();
    // Ignore accidental taps triggered at the end of a swipe-to-turn gesture
    if (typeof e.delta === 'number' && e.delta > 10) return;
    if (lastPointerDown.current && e.nativeEvent) {
      const moved = Math.hypot(
        e.nativeEvent.clientX - lastPointerDown.current.x,
        e.nativeEvent.clientY - lastPointerDown.current.y
      );
      if (moved > 10) return;
    }
    const wp = new THREE.Vector3();
    groupRef.current?.getWorldPosition(wp);
    onSelect(memory, wp);
  };

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      onPointerDown={handlePointerDown}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
        onHover?.(memory);
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'default';
        onHover?.(null);
      }}
      onClick={handleClick}
    >
      {/* Ambient backlight halo hugging the floating frame */}
      <mesh position={[0, 0, -0.12]}>
        <planeGeometry args={[totalW + 0.28, totalH + 0.28]} />
        <meshBasicMaterial
          ref={glowMatRef}
          color={theme.accent}
          transparent
          opacity={0.22}
          toneMapped={false}
        />
      </mesh>

      {/* Deep museum backing box */}
      <mesh position={[0, 0, -0.04]}>
        <boxGeometry args={[totalW - 0.05, totalH - 0.05, frameDepth]} />
        <meshStandardMaterial color="#170b10" roughness={0.6} metalness={0.2} />
      </mesh>

      {/* Beveled Metallic Museum Frame Molding */}
      <mesh position={[0, totalH / 2 - 0.05, 0.05]}>
        <boxGeometry args={[totalW, 0.1, 0.13]} />
        <meshStandardMaterial color={theme.frameMetal} metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[0, -totalH / 2 + 0.05, 0.05]}>
        <boxGeometry args={[totalW, 0.1, 0.13]} />
        <meshStandardMaterial color={theme.frameMetal} metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[-totalW / 2 + 0.05, 0, 0.05]}>
        <boxGeometry args={[0.1, totalH - 0.2, 0.13]} />
        <meshStandardMaterial color={theme.frameMetal} metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[totalW / 2 - 0.05, 0, 0.05]}>
        <boxGeometry args={[0.1, totalH - 0.2, 0.13]} />
        <meshStandardMaterial color={theme.frameMetal} metalness={0.92} roughness={0.2} />
      </mesh>

      {/* Soft archival museum passe-partout matte board */}
      <mesh position={[0, 0, 0.042]}>
        <planeGeometry args={[imgW + matPad * 2, imgH + matPad * 2]} />
        <meshStandardMaterial color="#f5ede8" roughness={0.9} metalness={0.0} />
      </mesh>

      {/* Crisp Photograph / Captured Video Poster Surface */}
      <mesh position={[0, 0, 0.056]}>
        <planeGeometry args={[imgW, imgH]} />
        <meshBasicMaterial map={texture ?? fallbackTex} toneMapped={false} />
      </mesh>

      {/* Delicate museum glass sheen over photo */}
      <mesh position={[0, 0, 0.07]}>
        <planeGeometry args={[imgW, imgH]} />
        <meshPhysicalMaterial
          transparent
          opacity={hovered ? 0.03 : 0.07}
          roughness={0.05}
          metalness={0.1}
          clearcoat={1}
          depthWrite={false}
        />
      </mesh>

      {/* Video Play Emblem Overlay */}
      {memory.type === 'video' && (
        <group position={[0, 0, 0.1]}>
          <mesh>
            <circleGeometry args={[0.38, 36]} />
            <meshBasicMaterial color="#12070c" transparent opacity={0.72} />
          </mesh>
          <mesh ref={playRingRef}>
            <ringGeometry args={[0.4, 0.44, 36]} />
            <meshBasicMaterial color={theme.accent} toneMapped={false} />
          </mesh>
          <mesh position={[0.04, 0, 0.01]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.14, 0.24, 3]} />
            <meshBasicMaterial color="#fff5f0" toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* Subtle Floating Plaque Beneath Frame */}
      <mesh position={[0, -totalH / 2 - 0.34, 0.06]}>
        <planeGeometry args={[Math.min(2.8, totalW + 0.35), 0.5]} />
        <meshBasicMaterial map={titleLabelTex} transparent depthWrite={false} />
      </mesh>

      {/* Thin brass hanging filaments */}
      {[-imgW * 0.4, imgW * 0.4].map((hx) => (
        <mesh key={hx} position={[hx, totalH / 2 + 2.2, 0.02]}>
          <cylinderGeometry args={[0.008, 0.008, 4.4, 6]} />
          <meshStandardMaterial
            color={theme.frameMetal}
            metalness={0.9}
            roughness={0.25}
            opacity={0.55}
            transparent
          />
        </mesh>
      ))}
    </group>
  );
}
