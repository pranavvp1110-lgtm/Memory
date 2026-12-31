import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, Film, MapPin, Heart } from 'lucide-react';
import type { MemoryItem, MemoryRoom } from '../../types';
import { audioEngine } from '../../audio/AudioEngine';

let cachedSupportsDisplayTransition: boolean | undefined;
function canTransitionDisplay(): boolean {
  if (cachedSupportsDisplayTransition !== undefined) return cachedSupportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedSupportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedSupportsDisplayTransition;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay();
}

interface MemoryLightboxProps {
  memory: MemoryItem | null;
  room: MemoryRoom | null;
  onClose: () => void;
  onNavigate: (direction: -1 | 1) => void;
}

export function MemoryLightbox({ memory, room, onClose, onNavigate }: MemoryLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoError, setVideoError] = useState(false);

  // Open / close native modal dialog cleanly with top-layer animation fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (memory) {
      setVideoError(false);
      if (!dialog.open) {
        dialog.removeAttribute('data-closing');
        dialog.showModal();
      }
    } else if (dialog.open) {
      void closeAnimated(dialog);
    }
  }, [memory]);

  const closeAnimated = async (dialog: HTMLDialogElement) => {
    videoRef.current?.pause();
    audioEngine.setVideoDucking(false);

    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 450)),
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }

    if (dialog.open) dialog.close();
  };

  // Native cancel interception & Safari closedby fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };

    const handleClose = () => {
      dialog.returnValue = '';
      audioEngine.setVideoDucking(false);
      onClose();
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);

    // Fallback light dismiss where closedby is unsupported (e.g., Safari)
    let cleanupFallback = () => {};
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) onClose();
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      cleanupFallback();
    };
  }, [onClose]);

  // Arrow key navigation inside lightbox
  useEffect(() => {
    if (!memory) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') onNavigate(-1);
      if (e.key === 'ArrowRight') onNavigate(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [memory, onNavigate]);

  const count = room?.memories.length ?? 0;
  const currentIdx = memory && room ? room.memories.findIndex((m) => m.id === memory.id) : -1;

  return (
    <dialog
      ref={dialogRef}
      className="memory-lightbox"
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="memory-lightbox-title"
      style={
        room
          ? ({ '--room-accent': room.theme.accent, '--room-glow': room.theme.glow } as React.CSSProperties)
          : undefined
      }
    >
      {memory && room && (
        <div className="lightbox-shell">
          <button
            type="button"
            className="lightbox-close"
            onClick={onClose}
            aria-label="Close memory"
            autoFocus
          >
            <X size={20} />
          </button>

          <div className="lightbox-media-wrap">
            {memory.type === 'video' && !videoError ? (
              <video
                ref={videoRef}
                key={memory.id}
                src={memory.src}
                poster={memory.poster}
                controls
                playsInline
                className="lightbox-media"
                onPlay={() => audioEngine.setVideoDucking(true)}
                onPause={() => audioEngine.setVideoDucking(false)}
                onEnded={() => audioEngine.setVideoDucking(false)}
                onError={() => setVideoError(true)}
              />
            ) : memory.type === 'video' && videoError ? (
              <div className="lightbox-video-placeholder">
                {memory.poster && (
                  <img src={memory.poster} alt={memory.title} className="lightbox-poster-bg" />
                )}
                <div className="lightbox-video-note">
                  <Film size={28} />
                  <p className="video-note-title">Ready for your video clip</p>
                  <p className="video-note-sub">
                    Drop your MP4 at <code>public{memory.src}</code> and it will play right here with cinema sound.
                  </p>
                </div>
              </div>
            ) : (
              <img
                key={memory.id}
                src={memory.src}
                alt={memory.title}
                className="lightbox-media"
              />
            )}

            {count > 1 && (
              <>
                <button
                  type="button"
                  className="lightbox-nav prev"
                  onClick={() => onNavigate(-1)}
                  aria-label="Previous memory"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  className="lightbox-nav next"
                  onClick={() => onNavigate(1)}
                  aria-label="Next memory"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}
          </div>

          <div className="lightbox-caption">
            <div className="lightbox-meta-row">
              <span className="lightbox-room-chip">
                Room {room.number} · {room.title}
              </span>
              <span className="lightbox-date">
                {memory.date}
                {memory.location ? (
                  <>
                    {' '}
                    <span className="dot-sep">•</span> <MapPin size={12} className="inline-icon" /> {memory.location}
                  </>
                ) : null}
              </span>
            </div>

            <h1 id="memory-lightbox-title" className="lightbox-title">
              {memory.title}
            </h1>

            <p className="lightbox-message">{memory.message}</p>

            {count > 1 && (
              <div className="lightbox-footer-row">
                <div className="lightbox-dots" aria-hidden="true">
                  {room.memories.map((m, idx) => (
                    <span
                      key={m.id}
                      className={`lightbox-dot ${idx === currentIdx ? 'is-active' : ''}`}
                    />
                  ))}
                </div>
                <span className="lightbox-counter">
                  <Heart size={12} className="inline-icon" /> {currentIdx + 1} / {count}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
