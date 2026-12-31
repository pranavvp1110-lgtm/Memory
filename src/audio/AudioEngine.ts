import gsap from 'gsap';

/**
 * Manages real HTML <audio> elements for:
 * - Heartbeat loop (synced smoothly to opening & journey transition)
 * - Door opening harmonic sound effect
 * - Per-room & hallway atmospheric background music with silky GSAP crossfades
 */
class HeartAudioEngine {
  private heartbeatEl: HTMLAudioElement | null = null;
  private doorOpenEl: HTMLAudioElement | null = null;
  private ambientMap = new Map<string, HTMLAudioElement>();
  private activeAmbientKey: string | null = null;
  private muted = false;
  private unlocked = false;
  private pausedForVideo = false;
  private masterAmbientVol = 0.42;
  private desiredHeartbeatVol = 0.34;
  private heartbeatActive = false;

  private ensureElements() {
    if (typeof window === 'undefined') return;
    if (!this.heartbeatEl) {
      const hb = new Audio('/audio/heartbeat.wav');
      hb.loop = true;
      hb.preload = 'auto';
      hb.volume = 0;
      this.heartbeatEl = hb;
    }
    if (!this.doorOpenEl) {
      const door = new Audio('/audio/door-open.wav');
      door.loop = false;
      door.preload = 'auto';
      door.volume = 0.65;
      this.doorOpenEl = door;
    }
  }

  private getAmbientElement(src: string): HTMLAudioElement {
    let el = this.ambientMap.get(src);
    if (!el) {
      el = new Audio(src);
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      this.ambientMap.set(src, el);
    }
    return el;
  }

  public unlock() {
    this.ensureElements();
    if (this.unlocked) return;
    this.unlocked = true;
    if (this.heartbeatActive && !this.muted) {
      this.playHeartbeat(this.desiredHeartbeatVol, 0.8);
    }
    if (this.activeAmbientKey && !this.muted && !this.pausedForVideo) {
      const el = this.ambientMap.get(this.activeAmbientKey);
      el?.play().catch(() => {});
    }
  }

  public isMuted() {
    return this.muted;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.ensureElements();

    if (this.heartbeatEl) {
      gsap.killTweensOf(this.heartbeatEl);
      if (muted) {
        gsap.to(this.heartbeatEl, {
          volume: 0,
          duration: 0.35,
          onComplete: () => {
            if (this.muted) this.heartbeatEl?.pause();
          },
        });
      } else if (this.heartbeatActive) {
        this.heartbeatEl.play().catch(() => {});
        gsap.to(this.heartbeatEl, { volume: this.desiredHeartbeatVol, duration: 0.5 });
      }
    }

    if (this.activeAmbientKey) {
      const active = this.ambientMap.get(this.activeAmbientKey);
      if (active) {
        gsap.killTweensOf(active);
        if (muted || this.pausedForVideo) {
          gsap.to(active, { volume: 0, duration: 0.45 });
        } else {
          active.play().catch(() => {});
          gsap.to(active, { volume: this.masterAmbientVol, duration: 0.65 });
        }
      }
    }
  }

  public playHeartbeat(targetVol = 0.34, fadeDuration = 1.4) {
    this.ensureElements();
    this.heartbeatActive = true;
    this.desiredHeartbeatVol = targetVol;
    const hb = this.heartbeatEl;
    if (!hb) return;

    if (this.muted) return;
    hb.play()
      .then(() => {
        gsap.killTweensOf(hb);
        gsap.to(hb, { volume: targetVol, duration: fadeDuration, ease: 'power2.out' });
      })
      .catch(() => {
        // Browser autoplay blocked until first user gesture; unlock() will retry seamlessly.
      });
  }

  public swellHeartbeat(targetVol = 0.92, duration = 2.0, playbackRate = 1.24) {
    this.ensureElements();
    this.heartbeatActive = true;
    this.desiredHeartbeatVol = targetVol;
    const hb = this.heartbeatEl;
    if (!hb || this.muted) return;
    hb.play().catch(() => {});
    gsap.killTweensOf(hb);
    gsap.to(hb, {
      volume: Math.min(1, targetVol),
      playbackRate,
      duration,
      ease: 'power2.in',
    });
  }

  public stopHeartbeat(fadeDuration = 1.2) {
    this.heartbeatActive = false;
    const hb = this.heartbeatEl;
    if (!hb) return;
    gsap.killTweensOf(hb);
    gsap.to(hb, {
      volume: 0,
      duration: fadeDuration,
      ease: 'power2.out',
      onComplete: () => {
        hb.pause();
        hb.playbackRate = 1;
      },
    });
  }

  public playDoorOpen() {
    this.ensureElements();
    if (this.muted || !this.doorOpenEl) return;
    this.doorOpenEl.currentTime = 0;
    this.doorOpenEl.volume = 0.62;
    this.doorOpenEl.play().catch(() => {});
  }

  public crossfadeAmbient(src: string, fadeDuration = 1.6) {
    this.ensureElements();
    const prevKey = this.activeAmbientKey;
    if (prevKey === src) {
      const current = this.getAmbientElement(src);
      if (!this.muted && !this.pausedForVideo) {
        current.play().catch(() => {});
        gsap.to(current, { volume: this.masterAmbientVol, duration: 0.7 });
      }
      return;
    }

    // Fade out previous track
    if (prevKey) {
      const prevEl = this.ambientMap.get(prevKey);
      if (prevEl) {
        gsap.killTweensOf(prevEl);
        gsap.to(prevEl, {
          volume: 0,
          duration: fadeDuration,
          ease: 'power2.inOut',
          onComplete: () => {
            if (this.activeAmbientKey !== prevKey) prevEl.pause();
          },
        });
      }
    }

    this.activeAmbientKey = src;
    const nextEl = this.getAmbientElement(src);
    gsap.killTweensOf(nextEl);
    if (!this.muted && !this.pausedForVideo) {
      nextEl.play().catch(() => {});
      gsap.to(nextEl, {
        volume: this.masterAmbientVol,
        duration: fadeDuration,
        ease: 'power2.inOut',
      });
    }
  }

  public setVideoDucking(playingVideo: boolean) {
    this.pausedForVideo = playingVideo;
    if (!this.activeAmbientKey) return;
    const el = this.ambientMap.get(this.activeAmbientKey);
    if (!el) return;
    gsap.killTweensOf(el);
    if (playingVideo || this.muted) {
      gsap.to(el, { volume: 0.04, duration: 0.5 });
    } else {
      el.play().catch(() => {});
      gsap.to(el, { volume: this.masterAmbientVol, duration: 0.8 });
    }
  }

  public dispose() {
    this.heartbeatEl?.pause();
    this.doorOpenEl?.pause();
    this.ambientMap.forEach((el) => el.pause());
    this.ambientMap.clear();
  }
}

export const audioEngine = new HeartAudioEngine();
