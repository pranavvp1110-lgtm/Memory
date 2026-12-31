interface LoadingScreenProps {
  visible: boolean;
  progress: number;
}

export function LoadingScreen({ visible, progress }: LoadingScreenProps) {
  return (
    <div
      className={`loading-screen ${visible ? 'is-visible' : 'is-hidden'}`}
      aria-hidden={!visible}
    >
      <div className="loading-glow" />
      <div className="loading-content">
        <svg className="loading-heart" viewBox="0 0 64 64" width="54" height="54" aria-hidden="true">
          <path
            d="M32 54S10 40.2 10 23.8C10 15.6 16.4 10 23.4 10c4.1 0 7.1 2.2 8.6 5.1C33.5 12.2 36.5 10 40.6 10 47.6 10 54 15.6 54 23.8 54 40.2 32 54 32 54Z"
            fill="none"
            stroke="url(#heartGrad)"
            strokeWidth="1.8"
          />
          <defs>
            <linearGradient id="heartGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffd7bd" />
              <stop offset="50%" stopColor="#ff88a9" />
              <stop offset="100%" stopColor="#d92b55" />
            </linearGradient>
          </defs>
        </svg>
        <p className="loading-eyebrow">Inside My Heart</p>
        <p className="loading-caption">Preparing something made only for you...</p>
        <div className="loading-bar-track">
          <div className="loading-bar-fill" style={{ transform: `scaleX(${progress})` }} />
        </div>
      </div>
    </div>
  );
}
