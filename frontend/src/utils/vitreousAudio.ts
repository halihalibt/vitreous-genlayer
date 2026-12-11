import type { VitalityStatus } from "../config/vitreous";

// Underwater glass-chamber hydrophone & sonar synthesis (strictly opt-in, muted by default)
class VitreousAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private lastTickMs = 0;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) {
      const ctx = this.ensureContext();
      if (ctx) {
        // Gentle submerged hydrophone ping
        this.playTone(ctx, 523.25, 0.022, 0.9, 0, "sine", 1300, 493.88);
        this.playTone(ctx, 261.63, 0.018, 1.1, 0.08, "triangle", 620);
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private playTone(
    ctx: AudioContext,
    freq: number,
    peakGain: number,
    duration: number,
    delay = 0,
    type: OscillatorType = "sine",
    cutoffHz = 900,
    endFreq?: number
  ): void {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoffHz, now);
    filter.Q.setValueAtTime(2.6, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playGlassTap(depthRatio = 0.2): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastTickMs < 110) return;
    this.lastTickMs = nowMs;

    // Deeper underwater = lower resonant pitch
    const baseHz = 740 - depthRatio * 340;
    this.playTone(ctx, baseHz, 0.02, 0.32, 0, "sine", 1400, baseHz * 0.94);
  }

  public playSonarPing(step = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const freqs = [392.0, 440.0, 523.25, 587.33];
    const f = freqs[step % freqs.length];
    this.playTone(ctx, f, 0.024, 0.65, 0, "sine", 1200, f * 0.98);
    this.playTone(ctx, f * 0.5, 0.015, 0.72, 0.04, "triangle", 480);
  }

  public playVerdict(status: VitalityStatus): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (status === "NECROTIC") {
      // Cold clinical flatline beep + muffled pressure thud
      this.playTone(ctx, 880, 0.024, 0.95, 0, "sine", 1600);
      this.playTone(ctx, 110, 0.04, 0.7, 0.06, "triangle", 260, 58);
      return;
    }
    if (status === "DORMANT") {
      this.playTone(ctx, 329.63, 0.024, 0.75, 0, "sine", 950);
      this.playTone(ctx, 311.13, 0.02, 0.9, 0.14, "sine", 820);
      return;
    }
    // VITAL clear glass harmonic chord
    [392.0, 493.88, 587.33, 783.99].forEach((hz, i) => {
      this.playTone(ctx, hz, 0.02 - i * 0.002, 1.05, i * 0.06, "sine", 1800);
    });
  }

  public playClawbackSealBreak(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    // Pressurized airlock release + crystal snap
    this.playTone(ctx, 180, 0.045, 0.65, 0, "sawtooth", 420, 62);
    this.playTone(ctx, 1046.5, 0.022, 0.4, 0.05, "triangle", 2200, 659.25);
    this.playTone(ctx, 523.25, 0.026, 0.95, 0.15, "sine", 1400);
  }
}

export const vitreousAudio = new VitreousAudioEngine();
