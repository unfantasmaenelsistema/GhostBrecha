// Synthesized Web Audio API sound effects for GhostBrecha
// Zero external audio assets needed; 100% client-side.

class CyberAudioEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.muted = window.localStorage.getItem('ghostbrecha_muted') === 'true';
      } catch {
        // Almacenamiento bloqueado por el navegador
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('ghostbrecha_muted', String(this.muted));
      } catch {
        // Almacenamiento bloqueado por el navegador
      }
    }
    if (!this.muted) {
      this.playClick();
    }
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.08,
    delay = 0,
    endFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + Math.min(0.015, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.playTone(620, 0.06, 'triangle', 0.045, 0, 480);
  }

  public playDiceRoll(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    // Rapid wooden/polymer clatter ticks
    for (let i = 0; i < 6; i++) {
      const pitch = 240 + Math.random() * 260;
      this.playTone(pitch, 0.045, 'square', 0.032, i * 0.055, pitch * 0.7);
    }
    this.playTone(420, 0.09, 'triangle', 0.06, 0.36, 300);
  }

  public playFootstep(stepIndex = 0): void {
    const base = stepIndex % 2 === 0 ? 185 : 210;
    this.playTone(base + (Math.random() - 0.5) * 16, 0.055, 'triangle', 0.05, 0, 95);
  }

  public playDoorOpen(): void {
    // Crisp pneumatic latch + subtle low slide
    this.playTone(540, 0.07, 'square', 0.035, 0, 720);
    this.playTone(190, 0.22, 'sawtooth', 0.03, 0.06, 130);
    this.playTone(390, 0.14, 'triangle', 0.045, 0.16, 260);
  }

  public playSecretPassage(): void {
    // Mysterious descending-ascending cyber chime
    this.playTone(330, 0.18, 'sine', 0.06, 0, 220);
    this.playTone(440, 0.2, 'sine', 0.06, 0.09, 660);
    this.playTone(880, 0.28, 'triangle', 0.04, 0.18, 520);
  }

  public playClueReveal(): void {
    // Noir revelation minor-major chord swell
    this.playTone(293.66, 0.35, 'triangle', 0.06, 0);
    this.playTone(440, 0.35, 'sine', 0.05, 0.07);
    this.playTone(554.37, 0.45, 'triangle', 0.05, 0.14);
  }

  public playNoRefute(): void {
    // Tense double pulse indicating nobody refuted
    this.playTone(220, 0.16, 'triangle', 0.06, 0, 196);
    this.playTone(196, 0.28, 'triangle', 0.05, 0.18, 146.8);
  }

  public playAccusationSuspense(): void {
    // Low dramatic heartbeat drone before reveal
    this.playTone(110, 0.55, 'sawtooth', 0.04, 0, 98);
    this.playTone(164.81, 0.55, 'triangle', 0.045, 0.12, 155.56);
    this.playTone(233.08, 0.65, 'sine', 0.04, 0.24, 220);
  }

  public playVictory(): void {
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25];
    notes.forEach((n, i) => {
      this.playTone(n, 0.42, 'triangle', 0.07, i * 0.09);
    });
  }

  public playElimination(): void {
    this.playTone(246.94, 0.28, 'sawtooth', 0.045, 0, 196);
    this.playTone(185, 0.45, 'sawtooth', 0.045, 0.22, 110);
  }
}

export const audioEngine = new CyberAudioEngine();
