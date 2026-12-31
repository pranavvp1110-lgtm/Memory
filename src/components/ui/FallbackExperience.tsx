import { useState } from 'react';
import { ArrowLeft, Heart, Film } from 'lucide-react';
import { HALLWAY_COPY, MEMORY_ROOMS, OPENING_COPY } from '../../data/memories';
import type { MemoryItem, MemoryRoom } from '../../types';
import { MemoryLightbox } from './MemoryLightbox';

/**
 * Elegant 2D CSS-driven sanctuary fallback automatically presented when WebGL
 * is unavailable or a device loses its graphics context, so every visitor still
 * experiences the full romantic story, doors, rooms, and memories smoothly.
 */
export function FallbackExperience() {
  const [entered, setEntered] = useState(false);
  const [activeRoom, setActiveRoom] = useState<MemoryRoom | null>(null);
  const [selectedMemory, setSelectedMemory] = useState<MemoryItem | null>(null);
  const [noText, setNoText] = useState<string | null>(null);

  const navigateMemory = (dir: -1 | 1) => {
    if (!activeRoom || !selectedMemory) return;
    const idx = activeRoom.memories.findIndex((m) => m.id === selectedMemory.id);
    const next = (idx + dir + activeRoom.memories.length) % activeRoom.memories.length;
    setSelectedMemory(activeRoom.memories[next]);
  };

  return (
    <div className="fallback-root">
      {!entered ? (
        <div className="fallback-opening">
          <div className="fallback-heart-orb" aria-hidden="true">
            <Heart size={64} strokeWidth={1.1} />
          </div>
          <p className="opening-lead">{OPENING_COPY.leadLine}</p>
          <h1 className="opening-question">{OPENING_COPY.questionLine}</h1>
          <div className="opening-actions is-ready">
            <button type="button" className="btn-yes" onClick={() => setEntered(true)}>
              {OPENING_COPY.yesLabel}
            </button>
            <button
              type="button"
              className="btn-no"
              onClick={() => setNoText(OPENING_COPY.noMessages[0])}
            >
              {OPENING_COPY.noLabel}
            </button>
          </div>
          {noText && <p className="opening-nudge is-shown">{noText}</p>}
        </div>
      ) : !activeRoom ? (
        <div className="fallback-hall">
          <header className="fallback-header">
            <p className="hud-eyebrow">Inside My Heart</p>
            <h1>{HALLWAY_COPY.title}</h1>
            <p>{HALLWAY_COPY.subtitle}</p>
          </header>
          <div className="fallback-doors-grid">
            {MEMORY_ROOMS.map((room) => (
              <button
                key={room.id}
                type="button"
                className="fallback-door-card"
                style={{ '--room-accent': room.theme.accent } as React.CSSProperties}
                onClick={() => setActiveRoom(room)}
              >
                <span className="fallback-door-num">
                  {room.isGrandGolden ? 'Top Floor · Golden Crown' : `Floor ${room.floor} · Room ${room.number}`}
                </span>
                <h2>{room.title}</h2>
                <p>{room.subtitle}</p>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="fallback-room">
          <button
            type="button"
            className="hud-back-btn"
            onClick={() => setActiveRoom(null)}
          >
            <ArrowLeft size={16} /> Back to Heart
          </button>
          <header className="fallback-header">
            <p className="hud-eyebrow" style={{ color: activeRoom.theme.accent }}>
              Room {activeRoom.number} · {activeRoom.atmosphereName}
            </p>
            <h1>{activeRoom.title}</h1>
            <p>{activeRoom.introLine}</p>
          </header>
          <div className="fallback-memories-grid">
            {activeRoom.memories.map((mem) => (
              <button
                key={mem.id}
                type="button"
                className="fallback-memory-card"
                onClick={() => setSelectedMemory(mem)}
              >
                <div className="fallback-thumb-wrap">
                  <img
                    src={mem.type === 'video' ? mem.poster || mem.src : mem.src}
                    alt={mem.title}
                  />
                  {mem.type === 'video' && (
                    <span className="fallback-film-badge">
                      <Film size={14} /> Film
                    </span>
                  )}
                </div>
                <span className="fallback-mem-title">{mem.title}</span>
                <span className="fallback-mem-date">{mem.date}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <MemoryLightbox
        memory={selectedMemory}
        room={activeRoom}
        onClose={() => setSelectedMemory(null)}
        onNavigate={navigateMemory}
      />
    </div>
  );
}
