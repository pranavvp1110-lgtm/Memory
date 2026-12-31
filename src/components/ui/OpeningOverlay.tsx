import { useEffect, useState } from 'react';
import { OPENING_COPY } from '../../data/memories';

interface OpeningOverlayProps {
  visible: boolean;
  onAccept: () => void;
  onInteract: () => void;
}

export function OpeningOverlay({ visible, onAccept, onInteract }: OpeningOverlayProps) {
  const [leadText, setLeadText] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [showButtons, setShowButtons] = useState(false);
  const [noAttempts, setNoAttempts] = useState(0);
  const [noOffset, setNoOffset] = useState({ x: 0, y: 0 });
  const [noMessage, setNoMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    const timers: number[] = [];

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    async function runSequence() {
      await wait(950);
      if (cancelled) return;

      for (let i = 1; i <= OPENING_COPY.leadLine.length; i++) {
        if (cancelled) return;
        setLeadText(OPENING_COPY.leadLine.slice(0, i));
        await wait(44);
      }

      await wait(1100);
      if (cancelled) return;

      for (let i = 1; i <= OPENING_COPY.questionLine.length; i++) {
        if (cancelled) return;
        setQuestionText(OPENING_COPY.questionLine.slice(0, i));
        await wait(48);
      }

      await wait(450);
      if (cancelled) return;
      setShowButtons(true);
    }

    runSequence();

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [visible]);

  const dodgeNoButton = (isClick = false) => {
    onInteract();
    const nextAttempt = noAttempts + 1;
    setNoAttempts(nextAttempt);
    setNoMessage(
      OPENING_COPY.noMessages[(nextAttempt - 1) % OPENING_COPY.noMessages.length]
    );

    const isTouch = window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 768;
    const rangeX = isTouch ? 36 : 155;
    const rangeY = isTouch ? 18 : 54;
    const dirX = Math.random() > 0.5 ? 1 : -1;
    const dirY = Math.random() > 0.5 ? 1 : -1;
    const newX = dirX * (rangeX * 0.42 + Math.random() * rangeX * 0.58);
    const newY = dirY * (rangeY * 0.28 + Math.random() * rangeY * 0.72);
    if (!isTouch || isClick) {
      setNoOffset({ x: newX, y: newY });
    }
  };

  return (
    <section
      className={`opening-overlay ${visible ? 'is-visible' : 'is-hidden'}`}
      aria-label="Opening invitation"
      onPointerDown={onInteract}
    >
      <div className="opening-bottom">
        <div className="opening-copy">
          <p className="opening-lead" aria-live="polite">
            {leadText}
            {leadText.length > 0 && questionText.length === 0 && (
              <span className="typing-caret" aria-hidden="true" />
            )}
          </p>
          <h1 className="opening-question" aria-live="polite">
            {questionText}
            {questionText.length > 0 && !showButtons && (
              <span className="typing-caret" aria-hidden="true" />
            )}
          </h1>
        </div>

        <div className={`opening-actions ${showButtons ? 'is-ready' : ''}`}>
          <button
            type="button"
            className="btn-yes"
            onClick={() => {
              onInteract();
              onAccept();
            }}
          >
            <span className="btn-yes-shimmer" aria-hidden="true" />
            <span>{OPENING_COPY.yesLabel}</span>
          </button>

          <button
            type="button"
            className="btn-no"
            style={{
              transform: `translate(${noOffset.x}px, ${noOffset.y}px)`,
            }}
            onMouseEnter={() => {
              if (!window.matchMedia('(pointer: coarse)').matches && noAttempts < 6) {
                dodgeNoButton(false);
              }
            }}
            onClick={() => dodgeNoButton(true)}
          >
            {OPENING_COPY.noLabel}
          </button>
        </div>

        <p className={`opening-nudge ${noMessage ? 'is-shown' : ''}`} role="status" aria-live="polite">
          {noMessage ?? ' '}
        </p>
      </div>
    </section>
  );
}
