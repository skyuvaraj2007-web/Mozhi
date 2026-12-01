/**
 * Web Audio API synthesizer for the LUSU Midnight Birthday Countdown.
 * Generates clock impacts, rising tension, midnight sub-boom, and firework bursts
 * without copyrighted audio files, respecting autoplay & mute controls.
 */
export class CountdownAudioManager {
  private ctx: AudioContext | null = null;
  private muted = false;
  private unlocked = false;

  public unlock(): boolean {
    if (typeof window === 'undefined') return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      this.unlocked = true;
      return true;
    } catch {
      return false;
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isUnlocked(): boolean {
    return this.unlocked;
  }

  /**
   * Subtle clock pulse during live countdown; deeper cinematic impact during final 10 seconds.
   */
  public playClockImpact(intensity = 0.35): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110 + intensity * 70, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.22);

      const peak = Math.min(0.32, 0.08 + intensity * 0.22);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch {
      // Ignore Web Audio errors
    }
  }

  /**
   * Synchronized firework burst (filtered noise crackle + low thump).
   */
  public playFireworkBurst(size: 'normal' | 'grand' = 'normal'): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const dur = size === 'grand' ? 0.55 : 0.35;
      const sampleCount = Math.floor(this.ctx.sampleRate * dur);
      const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.28));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(size === 'grand' ? 900 : 1200, now);
      filter.Q.value = 0.8;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(size === 'grand' ? 0.24 : 0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
    } catch {
      // Ignore Web Audio errors
    }
  }

  /**
   * Midnight 12:00:00 AM celestial impact + shimmering chord.
   */
  public playMidnightImpact(): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const freqs = [65.41, 130.81, 196.0, 261.63, 329.63, 392.0];
      for (const f of freqs) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = f < 140 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(f < 140 ? 0.18 : 0.08, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 2.25);
      }
      this.playFireworkBurst('grand');
    } catch {
      // Ignore Web Audio errors
    }
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.unlocked = false;
  }
}
