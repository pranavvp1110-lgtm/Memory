import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import * as THREE from 'three';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Crown,
  Film,
  Grid2x2,
  Mail,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FLOORS, getRoomsByFloor, HALLWAY_COPY, MEMORY_ROOMS, TOTAL_FLOORS } from './data/memories';
import type { DoorPhase, MemoryItem, MemoryRoom, SceneStage } from './types';
import { audioEngine } from './audio/AudioEngine';
import { HeartExperienceCanvas } from './components/three/HeartExperienceCanvas';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { OpeningOverlay } from './components/ui/OpeningOverlay';
import { MemoryLightbox } from './components/ui/MemoryLightbox';
import { LetterBoxModal } from './components/ui/LetterBoxModal';
import { FallbackExperience } from './components/ui/FallbackExperience';

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function App() {
  const [webglOk, setWebglOk] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0.2);

  const [stage, setStage] = useState<SceneStage>('opening');
  const [currentFloor, setCurrentFloor] = useState(1);
  const [revealOpening, setRevealOpening] = useState(false);
  const [igniteProgress, setIgniteProgress] = useState(0);
  const [journeyProgress, setJourneyProgress] = useState(0);
  const [flashOpacity, setFlashOpacity] = useState(0);

  const [hoveredDoor, setHoveredDoor] = useState<MemoryRoom | null>(null);
  const [openingDoorRoom, setOpeningDoorRoom] = useState<MemoryRoom | null>(null);
  const [doorPhase, setDoorPhase] = useState<DoorPhase>(null);
  const [activeRoom, setActiveRoom] = useState<MemoryRoom | null>(null);
  const [showHallWelcome, setShowHallWelcome] = useState(true);

  const [hoveredMemory, setHoveredMemory] = useState<MemoryItem | null>(null);
  const [selectedMemory, setSelectedMemory] = useState<MemoryItem | null>(null);
  const [focusMemoryPos, setFocusMemoryPos] = useState<THREE.Vector3 | null>(null);
  const [roomTurnSignal, setRoomTurnSignal] = useState<{ dir: -1 | 1; seq: number } | null>(null);
  const [showGalleryGrid, setShowGalleryGrid] = useState(false);
  const [letterBoxOpen, setLetterBoxOpen] = useState(false);
  const [hoveringLetterBox, setHoveringLetterBox] = useState(false);

  const [muted, setMuted] = useState(false);
  const transitionBusy = useRef(false);

  const currentFloorMeta = FLOORS[currentFloor - 1] ?? FLOORS[0];
  const currentFloorRooms = useMemo(() => getRoomsByFloor(currentFloor), [currentFloor]);

  useEffect(() => {
    setWebglOk(detectWebGL());
    const mq = window.matchMedia('(max-width: 768px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    let mounted = true;
    const urls = [
      '/images/beginning-coffee.jpg',
      '/images/happiness-rooftop.jpg',
      '/images/happiness-picnic.jpg',
      '/images/adventures-coast.jpg',
      '/images/adventures-stars.jpg',
      '/images/special-dinner.jpg',
    ];
    let done = 0;

    const finish = () => {
      if (!mounted) return;
      setLoadProgress(1);
      window.setTimeout(() => {
        if (!mounted) return;
        setLoading(false);
        setRevealOpening(true);
        audioEngine.playHeartbeat(0.32, 2.2);
      }, 450);
    };

    const timer = window.setTimeout(finish, 2600);
    urls.forEach((u) => {
      const img = new Image();
      img.onload = img.onerror = () => {
        done += 1;
        if (mounted) setLoadProgress(0.2 + (done / urls.length) * 0.8);
        if (done >= urls.length) {
          window.clearTimeout(timer);
          finish();
        }
      };
      img.src = u;
    });

    return () => {
      mounted = false;
      window.clearTimeout(timer);
      audioEngine.dispose();
    };
  }, []);

  const handleUnlockAudio = useCallback(() => {
    audioEngine.unlock();
  }, []);

  const toggleMute = useCallback(() => {
    audioEngine.unlock();
    const next = !muted;
    setMuted(next);
    audioEngine.setMuted(next);
  }, [muted]);

  const handleSelectFloor = useCallback((floorNum: number) => {
    const clamped = Math.max(1, Math.min(TOTAL_FLOORS, floorNum));
    setCurrentFloor(clamped);
    setHoveredDoor(null);
    setShowHallWelcome(false);
  }, []);

  // Cinematic journey: YES → ignite heart → swell heartbeat → warp tunnel → 5-floor Atrium
  const handleAcceptInvitation = useCallback(() => {
    if (transitionBusy.current || stage !== 'opening') return;
    transitionBusy.current = true;
    audioEngine.unlock();
    audioEngine.swellHeartbeat(0.95, 2.4, 1.28);

    const state = { ignite: 0, journey: 0, flash: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        transitionBusy.current = false;
      },
    });

    tl.to(state, {
      ignite: 1,
      duration: 1.35,
      ease: 'power2.in',
      onUpdate: () => setIgniteProgress(state.ignite),
    })
      .to(
        state,
        {
          flash: 0.72,
          duration: 0.45,
          ease: 'power2.in',
          onUpdate: () => setFlashOpacity(state.flash),
        },
        '-=0.4'
      )
      .call(() => setStage('journey'))
      .to(state, {
        flash: 0,
        duration: 0.65,
        ease: 'power2.out',
        onUpdate: () => setFlashOpacity(state.flash),
      })
      .to(
        state,
        {
          journey: 1,
          duration: 3.1,
          ease: 'power2.inOut',
          onUpdate: () => setJourneyProgress(state.journey),
        },
        '-=0.55'
      )
      .to(
        state,
        {
          flash: 1,
          duration: 0.55,
          ease: 'power2.in',
          onUpdate: () => setFlashOpacity(state.flash),
        },
        '-=0.5'
      )
      .call(() => {
        audioEngine.stopHeartbeat(1.1);
        audioEngine.crossfadeAmbient('/audio/ambient-hallway.wav', 1.8);
        setCurrentFloor(1);
        setStage('hallway');
        setShowHallWelcome(true);
        setIgniteProgress(0);
        setJourneyProgress(0);
      })
      .to(state, {
        flash: 0,
        duration: 1.2,
        ease: 'power2.out',
        onUpdate: () => setFlashOpacity(state.flash),
      });
  }, [stage]);

  useEffect(() => {
    if (stage !== 'hallway' || !showHallWelcome) return;
    const t = window.setTimeout(() => setShowHallWelcome(false), 7800);
    return () => window.clearTimeout(t);
  }, [stage, showHallWelcome]);

  // 3-beat cinematic door entry:
  // 1) Move camera close to the door
  // 2) Unlock & physically swing both door leaves wide open
  // 3) Step smoothly through the open doorway into the room!
  const handleSelectDoor = useCallback(
    (room: MemoryRoom) => {
      if (transitionBusy.current || openingDoorRoom) return;
      transitionBusy.current = true;
      audioEngine.unlock();
      setHoveredDoor(null);
      setShowHallWelcome(false);
      setCurrentFloor(room.floor);
      setOpeningDoorRoom(room);
      setDoorPhase('approach');

      const flashObj = { v: 0 };
      const tl = gsap.timeline({
        onComplete: () => {
          transitionBusy.current = false;
        },
      });

      // Beat 1: glide close up to the closed glowing door
      tl.to({}, { duration: 1.15 })
        // Beat 2: swing both doors wide open with sound while camera holds close!
        .call(() => {
          audioEngine.playDoorOpen();
          setDoorPhase('opening');
        })
        .to({}, { duration: 1.3 })
        // Beat 3: walk straight through the open doorway into the glowing room!
        .call(() => {
          setDoorPhase('entering');
        })
        .to(
          flashObj,
          {
            v: 0.94,
            duration: 0.55,
            ease: 'power2.in',
            onUpdate: () => setFlashOpacity(flashObj.v),
          },
          '+=0.38'
        )
        .call(() => {
          setActiveRoom(room);
          setOpeningDoorRoom(null);
          setDoorPhase(null);
          setFocusMemoryPos(null);
          setShowGalleryGrid(false);
          setStage('room');
          audioEngine.crossfadeAmbient(room.audioSrc, 1.4);
        })
        .to(flashObj, {
          v: 0,
          duration: 0.9,
          ease: 'power2.out',
          onUpdate: () => setFlashOpacity(flashObj.v),
        });
    },
    [openingDoorRoom]
  );

  const handleBackToHallway = useCallback(() => {
    if (transitionBusy.current || stage !== 'room') return;
    transitionBusy.current = true;
    const returnFloor = activeRoom?.floor ?? currentFloor;
    setSelectedMemory(null);
    setHoveredMemory(null);
    setFocusMemoryPos(null);
    setShowGalleryGrid(false);

    const flashObj = { v: 0 };
    gsap
      .timeline({
        onComplete: () => {
          transitionBusy.current = false;
        },
      })
      .to(flashObj, {
        v: 0.85,
        duration: 0.42,
        ease: 'power2.in',
        onUpdate: () => setFlashOpacity(flashObj.v),
      })
      .call(() => {
        setActiveRoom(null);
        setCurrentFloor(returnFloor);
        setStage('hallway');
        audioEngine.crossfadeAmbient('/audio/ambient-hallway.wav', 1.4);
      })
      .to(flashObj, {
        v: 0,
        duration: 0.85,
        ease: 'power2.out',
        onUpdate: () => setFlashOpacity(flashObj.v),
      });
  }, [stage, activeRoom, currentFloor]);

  const handleSwitchRoom = useCallback(
    (dir: -1 | 1) => {
      if (!activeRoom || transitionBusy.current) return;
      const idx = MEMORY_ROOMS.findIndex((r) => r.id === activeRoom.id);
      const next = MEMORY_ROOMS[(idx + dir + MEMORY_ROOMS.length) % MEMORY_ROOMS.length];
      transitionBusy.current = true;
      setSelectedMemory(null);
      setHoveredMemory(null);
      setFocusMemoryPos(null);
      audioEngine.playDoorOpen();

      const flashObj = { v: 0 };
      gsap
        .timeline({
          onComplete: () => {
            transitionBusy.current = false;
          },
        })
        .to(flashObj, {
          v: 0.82,
          duration: 0.35,
          ease: 'power2.in',
          onUpdate: () => setFlashOpacity(flashObj.v),
        })
        .call(() => {
          setCurrentFloor(next.floor);
          setActiveRoom(next);
          setShowGalleryGrid(false);
          audioEngine.crossfadeAmbient(next.audioSrc, 1.2);
        })
        .to(flashObj, {
          v: 0,
          duration: 0.8,
          ease: 'power2.out',
          onUpdate: () => setFlashOpacity(flashObj.v),
        });
    },
    [activeRoom]
  );

  const handleTurnRoom = useCallback((dir: -1 | 1) => {
    setRoomTurnSignal((prev) => ({ dir, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  const handleSelectMemory = useCallback((memory: MemoryItem, worldPos: THREE.Vector3) => {
    audioEngine.unlock();
    setFocusMemoryPos(worldPos.clone());
    setSelectedMemory(memory);
  }, []);

  const handleNavigateMemory = useCallback(
    (dir: -1 | 1) => {
      if (!activeRoom || !selectedMemory) return;
      const idx = activeRoom.memories.findIndex((m) => m.id === selectedMemory.id);
      const nextIdx = (idx + dir + activeRoom.memories.length) % activeRoom.memories.length;
      setSelectedMemory(activeRoom.memories[nextIdx]);
    },
    [activeRoom, selectedMemory]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && stage === 'room' && !selectedMemory) {
        handleBackToHallway();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage, selectedMemory, handleBackToHallway]);

  if (!webglOk) {
    return (
      <>
        <LoadingScreen visible={loading} progress={loadProgress} />
        <FallbackExperience />
      </>
    );
  }

  return (
    <main className="app-shell" onPointerDown={handleUnlockAudio}>
      <LoadingScreen visible={loading} progress={loadProgress} />

      <div className="canvas-layer">
        <HeartExperienceCanvas
          stage={stage}
          currentFloor={currentFloor}
          revealOpening={revealOpening}
          igniteProgress={igniteProgress}
          journeyProgress={journeyProgress}
          activeRoom={activeRoom}
          openingDoorRoom={openingDoorRoom}
          doorPhase={doorPhase}
          focusMemoryPos={focusMemoryPos}
          roomTurnSignal={roomTurnSignal}
          controlsEnabled={!selectedMemory && !letterBoxOpen && !loading}
          isMobile={isMobile}
          onHoverDoor={setHoveredDoor}
          onSelectDoor={handleSelectDoor}
          onOpenLetterBox={() => {
            audioEngine.unlock();
            audioEngine.playDoorOpen();
            setHoveringLetterBox(false);
            setLetterBoxOpen(true);
          }}
          onHoverLetterBox={setHoveringLetterBox}
          onSelectMemory={handleSelectMemory}
          onHoverMemory={setHoveredMemory}
          onContextLost={() => setWebglOk(false)}
        />
      </div>

      <div
        className={`portal-flash ${activeRoom?.isGrandGolden || currentFloor === TOTAL_FLOORS ? 'is-gold' : ''}`}
        style={{ opacity: flashOpacity }}
        aria-hidden="true"
      />

      {!loading && stage === 'opening' && (
        <OpeningOverlay
          visible={revealOpening && igniteProgress < 0.1}
          onAccept={handleAcceptInvitation}
          onInteract={handleUnlockAudio}
        />
      )}

      {stage === 'journey' && (
        <div className="journey-caption" aria-live="polite">
          <p>Entering my heart...</p>
        </div>
      )}

      <div className="hud-top">
        {stage === 'room' ? (
          <button type="button" className="hud-back-btn" onClick={handleBackToHallway}>
            <ArrowLeft size={16} />
            <span>Back to Floor {activeRoom?.floor ?? currentFloor}</span>
          </button>
        ) : (
          <div className={`hud-brand ${stage === 'hallway' ? 'is-visible' : ''}`}>
            <span
              className="hud-brand-dot"
              style={{
                background: currentFloorMeta.accent,
                boxShadow: `0 0 12px ${currentFloorMeta.accent}`,
              }}
              aria-hidden="true"
            />
            <span>Inside My Heart</span>
          </div>
        )}

        <button
          type="button"
          className="hud-sound-btn"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute music and sound' : 'Mute music and sound'}
        >
          {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
        </button>
      </div>

      {/* Stage 3: 5-Floor Soaring Atrium HUD */}
      {stage === 'hallway' && (
        <>
          <div className={`hall-welcome ${showHallWelcome && !openingDoorRoom ? 'is-visible' : ''}`}>
            <h1>{HALLWAY_COPY.title}</h1>
            <p>{HALLWAY_COPY.subtitle}</p>
          </div>

          {/* Current floor badge */}
          <div
            className={`floor-badge ${!showHallWelcome && !openingDoorRoom ? 'is-visible' : ''} ${
              currentFloorMeta.isGolden ? 'is-golden' : ''
            }`}
            style={{ '--floor-accent': currentFloorMeta.accent } as React.CSSProperties}
          >
            <span className="floor-badge-eyebrow">
              {currentFloorMeta.isGolden ? (
                <>
                  <Crown size={13} className="inline-icon" /> Top Floor · Golden Crown
                </>
              ) : (
                `Floor ${currentFloorMeta.floor} of ${TOTAL_FLOORS}`
              )}
            </span>
            <h2 className="floor-badge-name">{currentFloorMeta.name}</h2>
            <p className="floor-badge-sub">{currentFloorMeta.subtitle}</p>
          </div>

          {/* Sleek Right-Side 5-Floor Elevator Control */}
          <aside className="floor-elevator" aria-label="Floor selector">
            <button
              type="button"
              className="elevator-arrow"
              disabled={currentFloor >= TOTAL_FLOORS}
              onClick={() => handleSelectFloor(currentFloor + 1)}
              aria-label="Go up one floor"
            >
              <ChevronUp size={16} />
            </button>

            <div className="elevator-stops">
              {[...FLOORS].reverse().map((fl) => (
                <button
                  key={fl.floor}
                  type="button"
                  className={`elevator-stop ${fl.floor === currentFloor ? 'is-active' : ''} ${
                    fl.isGolden ? 'is-golden' : ''
                  }`}
                  style={{ '--stop-accent': fl.accent } as React.CSSProperties}
                  onClick={() => handleSelectFloor(fl.floor)}
                  title={`Floor ${fl.floor}: ${fl.name}`}
                >
                  {fl.isGolden ? <Crown size={14} /> : `F${fl.floor}`}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="elevator-arrow"
              disabled={currentFloor <= 1}
              onClick={() => handleSelectFloor(currentFloor - 1)}
              aria-label="Go down one floor"
            >
              <ChevronDown size={16} />
            </button>
          </aside>

          {/* Door / Letter Box Hover Tooltip */}
          <div
            className={`door-hover-pill ${
              (hoveredDoor || hoveringLetterBox) && !openingDoorRoom ? 'is-visible' : ''
            }`}
          >
            {hoveringLetterBox ? (
              <>
                <span className="door-hover-num" style={{ color: '#ffd86b' }}>
                  Top Floor · Letter Box
                </span>
                <span className="door-hover-title">Letters for Arpita</span>
                <span className="door-hover-sub">A special sealed letter waiting beside the Golden Door</span>
                <span className="door-hover-hint">Click to open</span>
              </>
            ) : hoveredDoor ? (
              <>
                <span className="door-hover-num" style={{ color: hoveredDoor.theme.accent }}>
                  {hoveredDoor.isGrandGolden
                    ? `Floor ${TOTAL_FLOORS} · Crown Sanctuary`
                    : `Floor ${hoveredDoor.floor} · Room ${hoveredDoor.number}`}
                </span>
                <span className="door-hover-title">{hoveredDoor.title}</span>
                <span className="door-hover-sub">{hoveredDoor.subtitle}</span>
                <span className="door-hover-hint">Click to step inside</span>
              </>
            ) : null}
          </div>

          {/* Current Floor Room Quick-Door Bar */}
          <nav className="hall-nav-rail" aria-label={`Floor ${currentFloor} memory rooms`}>
            <span className="hall-nav-hint">
              <Compass size={13} /> Drag to look · Use elevator for Floors 1–{TOTAL_FLOORS}
            </span>
            <div className="hall-nav-pills">
              {currentFloorRooms.map((room) => (
                <button
                  key={room.id}
                  type="button"
                  className={`hall-nav-pill ${room.isGrandGolden ? 'is-golden-pill' : ''}`}
                  style={{ '--pill-accent': room.theme.accent } as React.CSSProperties}
                  onClick={() => handleSelectDoor(room)}
                  onMouseEnter={() => setHoveredDoor(room)}
                  onMouseLeave={() => setHoveredDoor(null)}
                >
                  <span className="pill-num">
                    {room.isGrandGolden ? <Crown size={13} className="inline-icon" /> : room.number}
                  </span>
                  <span className="pill-label">{room.title}</span>
                </button>
              ))}
              {currentFloorMeta.isGolden && (
                <button
                  type="button"
                  className="hall-nav-pill is-letterbox-pill"
                  onClick={() => {
                    audioEngine.unlock();
                    audioEngine.playDoorOpen();
                    setHoveringLetterBox(false);
                    setLetterBoxOpen(true);
                  }}
                  onMouseEnter={() => setHoveringLetterBox(true)}
                  onMouseLeave={() => setHoveringLetterBox(false)}
                >
                  <span className="pill-num">
                    <Mail size={13} className="inline-icon" />
                  </span>
                  <span className="pill-label">Letter Box</span>
                </button>
              )}
            </div>
          </nav>
        </>
      )}

      {/* Stage 4: Inside a Memory Room HUD */}
      {stage === 'room' && activeRoom && (
        <>
          <header
            className="room-header"
            style={{ '--room-accent': activeRoom.theme.accent } as React.CSSProperties}
          >
            <p className="room-eyebrow">
              {activeRoom.isGrandGolden ? (
                <>
                  <Crown size={12} className="inline-icon" /> Top Floor · {activeRoom.atmosphereName}
                </>
              ) : (
                `Floor ${activeRoom.floor} · Room ${activeRoom.number} · ${activeRoom.atmosphereName}`
              )}
            </p>
            <h1 className="room-title">{activeRoom.title}</h1>
            <p className="room-subtitle">{activeRoom.introLine}</p>
          </header>

          <div className={`memory-hover-hint ${hoveredMemory && !selectedMemory ? 'is-visible' : ''}`}>
            {hoveredMemory && (
              <>
                <span className="mh-title">{hoveredMemory.title}</span>
                <span className="mh-cta">
                  {hoveredMemory.type === 'video' ? 'Click to watch memory' : 'Click to open memory'}
                </span>
              </>
            )}
          </div>

          <div className="room-turn-bar" role="group" aria-label="Turn around room">
            <button
              type="button"
              className="room-turn-btn"
              onClick={() => handleTurnRoom(-1)}
              aria-label="Turn left"
            >
              <RotateCcw size={15} />
              <span>Turn Left</span>
            </button>
            <span className="room-turn-hint">Swipe to look 360°</span>
            <button
              type="button"
              className="room-turn-btn"
              onClick={() => handleTurnRoom(1)}
              aria-label="Turn right"
            >
              <span>Turn Right</span>
              <RotateCw size={15} />
            </button>
          </div>

          <div className="room-footer-nav">
            <button
              type="button"
              className="room-step-btn"
              onClick={() => handleSwitchRoom(-1)}
              aria-label="Previous room"
            >
              <ChevronLeft size={16} />
              <span>Prev Room</span>
            </button>
            <button
              type="button"
              className="gallery-drawer-btn"
              onClick={() => setShowGalleryGrid((v) => !v)}
            >
              <Grid2x2 size={14} />
              <span>{showGalleryGrid ? 'Hide Grid' : `Browse All (${activeRoom.memories.length})`}</span>
            </button>
            <button
              type="button"
              className="room-step-btn"
              onClick={() => handleSwitchRoom(1)}
              aria-label="Next room"
            >
              <span>Next Room</span>
              <ChevronRight size={16} />
            </button>
          </div>

          {showGalleryGrid && (
            <div
              className="room-strip-overlay"
              style={{ '--room-accent': activeRoom.theme.accent } as React.CSSProperties}
              role="region"
              aria-label={`All memories in ${activeRoom.title}`}
            >
              <div className="room-strip-grid">
                {activeRoom.memories.map((mem) => (
                  <button
                    key={mem.id}
                    type="button"
                    className="room-strip-card"
                    onClick={() => {
                      setShowGalleryGrid(false);
                      setSelectedMemory(mem);
                    }}
                  >
                    <div className="room-strip-thumb">
                      {mem.type === 'video' && !mem.poster ? (
                        isMobile && activeRoom.memories.length > 16 ? (
                          <div className="room-strip-video-fallback" aria-hidden="true">
                            <Film size={24} />
                            <span>Tap to play</span>
                          </div>
                        ) : (
                          <video src={mem.src} muted playsInline preload="metadata" />
                        )
                      ) : (
                        <img src={mem.type === 'video' ? mem.poster || mem.src : mem.src} alt={mem.title} loading="lazy" />
                      )}
                      {mem.type === 'video' && (
                        <span className="room-strip-badge" aria-label="Video">
                          <Film size={12} />
                        </span>
                      )}
                    </div>
                    <span className="room-strip-title">{mem.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <MemoryLightbox
        memory={selectedMemory}
        room={activeRoom}
        onClose={() => setSelectedMemory(null)}
        onNavigate={handleNavigateMemory}
      />

      <LetterBoxModal
        open={letterBoxOpen}
        onClose={() => setLetterBoxOpen(false)}
      />
    </main>
  );
}
