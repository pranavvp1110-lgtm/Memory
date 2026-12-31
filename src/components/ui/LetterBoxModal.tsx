import { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, Mail, MailOpen, Sparkles, X, ArrowLeft, PartyPopper } from 'lucide-react';
import { LOVE_LETTERS, type LetterBlastType, type LoveLetter } from '../../data/letters';

interface LetterBoxModalProps {
  open: boolean;
  onClose: () => void;
}

interface ButterflySpec {
  id: number;
  startX: number;
  startY: number;
  driftX: number;
  driftY: number;
  rotate: number;
  scale: number;
  delay: number;
  duration: number;
  colorA: string;
  colorB: string;
}

interface ParticleSpec {
  id: number;
  startX: number;
  startY: number;
  driftX: number;
  driftY: number;
  rotate: number;
  scale: number;
  delay: number;
  duration: number;
  color: string;
  symbol: string;
  kind: 'heart' | 'petal' | 'star' | 'confetti' | 'snow' | 'spark';
}

interface FireworkSpec {
  id: number;
  originX: number;
  originY: number;
  angle: number;
  dist: number;
  delay: number;
  duration: number;
  color: string;
  size: number;
}

function seeded(seed: number, i: number, k: number): number {
  const x = Math.sin(seed * 91.7 + i * 17.3 + k * 43.1) * 43758.5453;
  return x - Math.floor(x);
}

function makeButterflies(seed: number, count = 30): ButterflySpec[] {
  const palettes = [
    ['#ffe69e', '#ffb84d'], // Royal gold
    ['#ffc4d6', '#ff6f9c'], // Rose blush
    ['#fff4e0', '#f7c59f'], // Pearl champagne
    ['#e6ccff', '#ff9ec4'], // Lavender rose
    ['#ffd86b', '#ff8fb1'], // Sunset gold-pink
  ];
  const list: ButterflySpec[] = [];
  for (let i = 0; i < count; i++) {
    const r = (k: number) => seeded(seed, i, k);
    const [colorA, colorB] = palettes[i % palettes.length];
    const angle = (r(1) - 0.5) * Math.PI * 1.45 - Math.PI / 2;
    const dist = 230 + r(2) * 370;
    list.push({
      id: i,
      startX: (r(3) - 0.5) * 160,
      startY: 20 + (r(4) - 0.5) * 48,
      driftX: Math.cos(angle) * dist,
      driftY: Math.sin(angle) * dist - 110,
      rotate: (r(5) - 0.5) * 46,
      scale: 0.58 + r(6) * 0.74,
      delay: r(7) * 0.85,
      duration: 2.8 + r(8) * 1.9,
      colorA,
      colorB,
    });
  }
  return list;
}

function makeHearts(seed: number, count = 38): ParticleSpec[] {
  const colors = ['#ff4d7e', '#ff85a2', '#ffb3c6', '#ffd86b', '#ff2e63', '#ffe5ec'];
  const symbols = ['❤️', '💕', '💖', '💗', '💓'];
  return Array.from({ length: count }, (_, i) => {
    const r = (k: number) => seeded(seed + 11, i, k);
    const angle = (r(1) - 0.5) * Math.PI * 1.6 - Math.PI / 2;
    const dist = 200 + r(2) * 400;
    return {
      id: i,
      startX: (r(3) - 0.5) * 140,
      startY: 40 + (r(4) - 0.5) * 40,
      driftX: Math.cos(angle) * dist,
      driftY: Math.sin(angle) * dist - 120,
      rotate: (r(5) - 0.5) * 60,
      scale: 0.7 + r(6) * 0.95,
      delay: r(7) * 0.7,
      duration: 2.6 + r(8) * 1.7,
      color: colors[i % colors.length],
      symbol: symbols[i % symbols.length],
      kind: 'heart',
    };
  });
}

function makePetals(seed: number, count = 42): ParticleSpec[] {
  const colors = ['#ff85a2', '#f7b2c4', '#ff5c8a', '#ffd1dc', '#f9c784'];
  return Array.from({ length: count }, (_, i) => {
    const r = (k: number) => seeded(seed + 23, i, k);
    const angle = r(1) * Math.PI * 2;
    const dist = 160 + r(2) * 380;
    return {
      id: i,
      startX: (r(3) - 0.5) * 180,
      startY: (r(4) - 0.5) * 60,
      driftX: Math.cos(angle) * dist,
      driftY: Math.sin(angle) * dist + (r(5) * 140 - 40),
      rotate: 180 + r(6) * 540,
      scale: 0.65 + r(7) * 0.85,
      delay: r(8) * 0.65,
      duration: 2.9 + r(9) * 1.8,
      color: colors[i % colors.length],
      symbol: '',
      kind: 'petal',
    };
  });
}

function makeStars(seed: number, count = 44): ParticleSpec[] {
  const colors = ['#ffe69e', '#fff7d6', '#ffd86b', '#ffc4d6', '#9ce2ff'];
  return Array.from({ length: count }, (_, i) => {
    const r = (k: number) => seeded(seed + 37, i, k);
    const angle = r(1) * Math.PI * 2;
    const dist = 170 + r(2) * 390;
    return {
      id: i,
      startX: (r(3) - 0.5) * 60,
      startY: (r(4) - 0.5) * 60,
      driftX: Math.cos(angle) * dist,
      driftY: Math.sin(angle) * dist,
      rotate: (r(5) - 0.5) * 260,
      scale: 0.55 + r(6) * 1.0,
      delay: r(7) * 0.5,
      duration: 2.2 + r(8) * 1.4,
      color: colors[i % colors.length],
      symbol: i % 3 === 0 ? '✦' : i % 3 === 1 ? '✨' : '★',
      kind: 'star',
    };
  });
}

function makeConfetti(seed: number, count = 58): ParticleSpec[] {
  const colors = ['#ffd86b', '#ff6f9c', '#fff4e0', '#9ce2ff', '#d6b4ff', '#ffb84d'];
  return Array.from({ length: count }, (_, i) => {
    const r = (k: number) => seeded(seed + 51, i, k);
    const angle = (r(1) - 0.5) * Math.PI * 1.4 - Math.PI / 2;
    const dist = 180 + r(2) * 410;
    return {
      id: i,
      startX: (r(3) - 0.5) * 120,
      startY: 50,
      driftX: Math.cos(angle) * dist,
      driftY: Math.sin(angle) * dist + 140,
      rotate: (r(4) > 0.5 ? 1 : -1) * (320 + r(5) * 420),
      scale: 0.7 + r(6) * 0.7,
      delay: r(7) * 0.45,
      duration: 2.5 + r(8) * 1.6,
      color: colors[i % colors.length],
      symbol: '',
      kind: 'confetti',
    };
  });
}

function makeSnowGlow(seed: number, count = 48): ParticleSpec[] {
  const colors = ['#a6e6ff', '#e0f7ff', '#ffd86b', '#ffffff', '#7dd4f2'];
  return Array.from({ length: count }, (_, i) => {
    const r = (k: number) => seeded(seed + 67, i, k);
    const angle = r(1) * Math.PI * 2;
    const dist = 180 + r(2) * 400;
    return {
      id: i,
      startX: (r(3) - 0.5) * 200,
      startY: -40 + (r(4) - 0.5) * 80,
      driftX: Math.cos(angle) * dist,
      driftY: Math.sin(angle) * dist + 60,
      rotate: (r(5) - 0.5) * 320,
      scale: 0.65 + r(6) * 0.9,
      delay: r(7) * 0.65,
      duration: 2.8 + r(8) * 1.8,
      color: colors[i % colors.length],
      symbol: i % 2 === 0 ? '❄' : '✨',
      kind: 'snow',
    };
  });
}

function makeFireworks(seed: number, bursts = 5): FireworkSpec[] {
  const colors = ['#ffd86b', '#ff6f9c', '#fff4e0', '#ffae5c', '#9ce2ff', '#e6ccff'];
  const origins = [
    { x: -210, y: -150 },
    { x: 210, y: -165 },
    { x: 0, y: -210 },
    { x: -160, y: 40 },
    { x: 170, y: 30 },
    { x: -90, y: -80 },
    { x: 110, y: -95 },
  ];
  const sparks: FireworkSpec[] = [];
  let id = 0;
  for (let b = 0; b < bursts; b++) {
    const o = origins[(b + seed) % origins.length];
    const baseDelay = b * 0.28;
    const baseColor = colors[(b * 2 + seed) % colors.length];
    const altColor = colors[(b * 2 + 1 + seed) % colors.length];
    const sparkCount = 18;
    for (let s = 0; s < sparkCount; s++) {
      const r = (k: number) => seeded(seed * 7 + b * 19, s, k);
      const angle = (s / sparkCount) * Math.PI * 2 + (r(1) - 0.5) * 0.2;
      const dist = 75 + r(2) * 115;
      sparks.push({
        id: id++,
        originX: o.x + (r(3) - 0.5) * 60,
        originY: o.y + (r(4) - 0.5) * 50,
        angle,
        dist,
        delay: baseDelay + r(5) * 0.08,
        duration: 1.05 + r(6) * 0.45,
        color: s % 2 === 0 ? baseColor : altColor,
        size: 5 + r(7) * 5,
      });
    }
  }
  return sparks;
}

const BLAST_LABELS: Record<LetterBlastType, string> = {
  butterflies: 'More Butterflies',
  hearts: 'More Hearts',
  petals: 'More Rose Petals',
  stars: 'More Sparkles',
  fireworks: 'More Fireworks',
  confetti: 'More Confetti',
  snowglow: 'More Winter Glow',
  grand: 'Blast Again',
};

function ButterflySvg({ colorA, colorB }: { colorA: string; colorB: string }) {
  return (
    <svg viewBox="0 0 64 52" width="44" height="36" aria-hidden="true" className="bf-svg">
      <g className="bf-wing bf-wing-left">
        <path
          d="M31 26 C22 4, 2 2, 4 20 C6 32, 20 34, 31 28 Z"
          fill={colorA}
          fillOpacity="0.92"
        />
        <path
          d="M30 28 C18 32, 8 44, 18 48 C26 51, 31 39, 31 30 Z"
          fill={colorB}
          fillOpacity="0.88"
        />
      </g>
      <g className="bf-wing bf-wing-right">
        <path
          d="M33 26 C42 4, 62 2, 60 20 C58 32, 44 34, 33 28 Z"
          fill={colorA}
          fillOpacity="0.92"
        />
        <path
          d="M34 28 C46 32, 56 44, 46 48 C38 51, 33 39, 33 30 Z"
          fill={colorB}
          fillOpacity="0.88"
        />
      </g>
      <ellipse cx="32" cy="27" rx="1.6" ry="9" fill="#5e3a16" opacity="0.8" />
    </svg>
  );
}

export function LetterBoxModal({ open, onClose }: LetterBoxModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedLetter, setSelectedLetter] = useState<LoveLetter | null>(null);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [finaleOpen, setFinaleOpen] = useState(false);
  const [activeBlast, setActiveBlast] = useState<LetterBlastType>('butterflies');
  const [burstCount, setBurstCount] = useState(0);

  const blastEffects = useMemo(() => {
    if (burstCount === 0) {
      return { butterflies: [], particles: [], fireworks: [] };
    }
    switch (activeBlast) {
      case 'butterflies':
        return {
          butterflies: makeButterflies(burstCount, 30),
          particles: [],
          fireworks: [],
        };
      case 'hearts':
        return {
          butterflies: [],
          particles: makeHearts(burstCount, 40),
          fireworks: [],
        };
      case 'petals':
        return {
          butterflies: makeButterflies(burstCount, 10),
          particles: makePetals(burstCount, 44),
          fireworks: [],
        };
      case 'stars':
        return {
          butterflies: [],
          particles: makeStars(burstCount, 46),
          fireworks: [],
        };
      case 'fireworks':
        return {
          butterflies: [],
          particles: makeStars(burstCount, 18),
          fireworks: makeFireworks(burstCount, 5),
        };
      case 'confetti':
        return {
          butterflies: [],
          particles: makeConfetti(burstCount, 60),
          fireworks: [],
        };
      case 'snowglow':
        return {
          butterflies: makeButterflies(burstCount, 8),
          particles: makeSnowGlow(burstCount, 48),
          fireworks: [],
        };
      case 'grand':
      default:
        return {
          butterflies: makeButterflies(burstCount, 34),
          particles: [...makeHearts(burstCount, 42), ...makeStars(burstCount + 5, 22)],
          fireworks: makeFireworks(burstCount, 7),
        };
    }
  }, [burstCount, activeBlast]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      setSelectedLetter(null);
      setEnvelopeOpened(false);
      setFinaleOpen(false);
      setBurstCount(0);
      if (!dialog.open) {
        dialog.removeAttribute('data-closing');
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
    };
  }, [onClose]);

  const handleBreakSealAndOpen = () => {
    if (envelopeOpened) return;
    setEnvelopeOpened(true);
    setActiveBlast(selectedLetter?.blastType ?? 'butterflies');
    setBurstCount((c) => c + 1);
  };

  const handleReplayBlast = () => {
    setBurstCount((c) => c + 1);
  };

  const handleGrandFinale = () => {
    setSelectedLetter(null);
    setEnvelopeOpened(false);
    setFinaleOpen(true);
    setActiveBlast('grand');
    setBurstCount((c) => c + 1);
  };

  const hasBlast =
    blastEffects.butterflies.length > 0 ||
    blastEffects.particles.length > 0 ||
    blastEffects.fireworks.length > 0;

  return (
    <>
      <dialog
        ref={dialogRef}
        className="letter-modal"
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="letter-box-heading"
      >
        <div className="letter-modal-shell">
          <button
            type="button"
            className="lightbox-close"
            onClick={onClose}
            aria-label="Close letter box"
            autoFocus
          >
            <X size={20} />
          </button>

          {/* STAGE A: Letter Box Collection */}
          {!selectedLetter && !finaleOpen && (
            <div className="letterbox-list-view">
              <div className="letterbox-header">
                <span className="letterbox-eyebrow">
                  <Sparkles size={13} className="inline-icon" /> Royal Golden Letter Box
                </span>
                <h1 id="letter-box-heading" className="letterbox-title">
                  Letters for Arpita
                </h1>
                <p className="letterbox-sub">
                  Pick an envelope to break its wax seal — each opens with its own surprise.
                </p>
              </div>

              <div className="letterbox-grid">
                {LOVE_LETTERS.map((letter) => (
                  <button
                    key={letter.id}
                    type="button"
                    className="envelope-card"
                    onClick={() => {
                      setSelectedLetter(letter);
                      setEnvelopeOpened(false);
                      setFinaleOpen(false);
                      setBurstCount(0);
                    }}
                  >
                    <div className="envelope-mini">
                      <div className="envelope-mini-flap" />
                      <span className="envelope-mini-seal">
                        <Heart size={14} fill="currentColor" />
                      </span>
                    </div>
                    <div className="envelope-card-copy">
                      <span className="env-num">
                        Letter {letter.number} · {letter.date}
                      </span>
                      <span className="env-title">{letter.title}</span>
                      <span className="env-sub">{letter.subtitle}</span>
                    </div>
                    <Mail size={18} className="env-icon" />
                  </button>
                ))}
              </div>

              <div className="finale-trigger-wrap">
                <button
                  type="button"
                  className="finale-trigger-btn"
                  onClick={handleGrandFinale}
                >
                  <PartyPopper size={18} />
                  <span>Last mein press krna</span>
                  <Heart size={16} fill="currentColor" />
                </button>
                <p className="finale-trigger-hint">
                  Open this only after reading all {LOVE_LETTERS.length} letters ✨
                </p>
              </div>
            </div>
          )}

          {/* STAGE C: Grand Finale Surprise */}
          {finaleOpen && (
            <div className="finale-screen">
              <div className="envelope-top-bar">
                <button
                  type="button"
                  className="letter-back-link"
                  onClick={() => {
                    setFinaleOpen(false);
                    setBurstCount(0);
                  }}
                >
                  <ArrowLeft size={15} /> Back to Letter Box
                </button>
                <button
                  type="button"
                  className="letter-butterfly-btn"
                  onClick={handleReplayBlast}
                >
                  <Sparkles size={14} /> Blast Again
                </button>
              </div>

              <div className="finale-card">
                <span className="finale-badge">
                  <Sparkles size={14} /> With all my heart <Sparkles size={14} />
                </span>
                <h1 id="letter-box-heading" className="finale-title">
                  Happy New Year Arpitajiiii
                </h1>
                <p className="finale-icons" aria-hidden="true">
                  ❤️ 🦋 🎆 💕 🦋 ❤️
                </p>
                <p className="finale-message">
                  Every laugh, every chaos, every fight, every hug, every dream — I want all of it
                  with you this year and every single year after.
                </p>
                <button
                  type="button"
                  className="finale-trigger-btn"
                  onClick={handleReplayBlast}
                >
                  <PartyPopper size={18} />
                  <span>Celebrate Again</span>
                  <Heart size={16} fill="currentColor" />
                </button>
              </div>
            </div>
          )}

          {/* STAGE B: Interactive 3D Envelope Opening + Unique Blast */}
          {selectedLetter && (
            <div className="envelope-stage">
              <div className="envelope-top-bar">
                <button
                  type="button"
                  className="letter-back-link"
                  onClick={() => {
                    setSelectedLetter(null);
                    setEnvelopeOpened(false);
                    setBurstCount(0);
                  }}
                >
                  <ArrowLeft size={15} /> Back to Letter Box
                </button>
                {envelopeOpened && (
                  <button
                    type="button"
                    className="letter-butterfly-btn"
                    onClick={handleReplayBlast}
                  >
                    <Sparkles size={14} /> {BLAST_LABELS[activeBlast]}
                  </button>
                )}
              </div>

              {!envelopeOpened ? (
                <div className="sealed-scene">
                  <p className="sealed-prompt">
                    <MailOpen size={16} className="inline-icon" /> Click the sealed letter to open it
                  </p>
                  <button
                    type="button"
                    className="interactive-envelope"
                    onClick={handleBreakSealAndOpen}
                    aria-label="Open sealed love letter"
                  >
                    <div className="env-back" />
                    <div className="env-letter-peek">
                      <span>{selectedLetter.salutation}</span>
                    </div>
                    <div className="env-front-left" />
                    <div className="env-front-right" />
                    <div className="env-front-bottom" />
                    <div className="env-flap" />
                    <span className="env-wax-seal">
                      <Heart size={20} fill="currentColor" />
                    </span>
                  </button>
                  <p className="sealed-caption">{selectedLetter.title}</p>
                </div>
              ) : (
                <div className="opened-scene">
                  <div className="interactive-envelope is-open is-mini" aria-hidden="true">
                    <div className="env-back" />
                    <div className="env-front-left" />
                    <div className="env-front-right" />
                    <div className="env-front-bottom" />
                    <div className="env-flap" />
                  </div>

                  <article className="parchment-letter" aria-labelledby="letter-box-heading">
                    <div className="parchment-corner tl" />
                    <div className="parchment-corner tr" />
                    <div className="parchment-corner bl" />
                    <div className="parchment-corner br" />

                    <p className="parchment-meta">
                      Letter {selectedLetter.number} · {selectedLetter.date}
                    </p>
                    <h1 id="letter-box-heading" className="parchment-salutation">
                      {selectedLetter.salutation}
                    </h1>
                    <p className="parchment-body">{selectedLetter.body}</p>
                    <p className="parchment-closing">{selectedLetter.closing}</p>
                  </article>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Magical Top-Layer Blast Overlay: Butterflies, Hearts, Petals, Stars, Confetti, Snow & Fireworks */}
        {hasBlast && (
          <div className="butterfly-layer" key={burstCount} aria-hidden="true">
            {blastEffects.butterflies.map((b) => (
              <div
                key={`bf-${b.id}`}
                className="butterfly-flight"
                style={
                  {
                    '--bx0': `${b.startX}px`,
                    '--by0': `${b.startY}px`,
                    '--bx1': `${b.driftX}px`,
                    '--by1': `${b.driftY}px`,
                    '--b-rot': `${b.rotate}deg`,
                    '--b-scale': b.scale,
                    '--b-delay': `${b.delay}s`,
                    '--b-dur': `${b.duration}s`,
                  } as React.CSSProperties
                }
              >
                <ButterflySvg colorA={b.colorA} colorB={b.colorB} />
              </div>
            ))}

            {blastEffects.particles.map((p) => (
              <div
                key={`pt-${p.kind}-${p.id}`}
                className={`blast-particle blast-${p.kind}`}
                style={
                  {
                    '--px0': `${p.startX}px`,
                    '--py0': `${p.startY}px`,
                    '--px1': `${p.driftX}px`,
                    '--py1': `${p.driftY}px`,
                    '--p-rot': `${p.rotate}deg`,
                    '--p-scale': p.scale,
                    '--p-delay': `${p.delay}s`,
                    '--p-dur': `${p.duration}s`,
                    '--p-color': p.color,
                  } as React.CSSProperties
                }
              >
                {p.symbol || null}
              </div>
            ))}

            {blastEffects.fireworks.map((fw) => (
              <span
                key={`fw-${fw.id}`}
                className="firework-spark"
                style={
                  {
                    '--fx0': `${fw.originX}px`,
                    '--fy0': `${fw.originY}px`,
                    '--fx1': `${fw.originX + Math.cos(fw.angle) * fw.dist}px`,
                    '--fy1': `${fw.originY + Math.sin(fw.angle) * fw.dist + 34}px`,
                    '--fw-delay': `${fw.delay}s`,
                    '--fw-dur': `${fw.duration}s`,
                    '--fw-color': fw.color,
                    '--fw-size': `${fw.size}px`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}
      </dialog>
    </>
  );
}
