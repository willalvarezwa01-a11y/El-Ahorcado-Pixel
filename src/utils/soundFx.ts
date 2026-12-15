// 8-bit chiptune Web Audio synthesizer (zero external dependencies)

class PixelSoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.06,
    delay = 0,
    slideToFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(440, 0.045, 'square', 0.035);
  }

  playLaser() {
    this.playTone(920, 0.09, 'square', 0.04, 0, 260);
  }

  playTargetHit() {
    this.playTone(660, 0.06, 'square', 0.05, 0, 990);
    this.playTone(990, 0.09, 'triangle', 0.05, 0.05);
  }

  playCorrect(combo = 1) {
    const base = 440 * Math.pow(1.06, Math.min(combo - 1, 8));
    this.playTone(base, 0.08, 'square', 0.055, 0);
    this.playTone(base * 1.25, 0.12, 'square', 0.055, 0.06);
  }

  playWrong() {
    this.playTone(190, 0.12, 'sawtooth', 0.06, 0, 115);
    this.playTone(130, 0.15, 'triangle', 0.07, 0.08, 85);
  }

  playHint() {
    this.playTone(587.33, 0.07, 'triangle', 0.06, 0);
    this.playTone(880, 0.14, 'triangle', 0.06, 0.07);
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, i === notes.length - 1 ? 0.28 : 0.11, 'square', 0.055, i * 0.09);
    });
  }

  playLose() {
    const notes = [329.63, 293.66, 261.63, 196.0];
    notes.forEach((freq, i) => {
      this.playTone(freq, i === notes.length - 1 ? 0.35 : 0.14, 'sawtooth', 0.05, i * 0.13);
    });
  }

  haptic(pattern: number | number[] = 12) {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // ignore unsupported vibration
      }
    }
  }
}

export const soundFx = new PixelSoundEngine();
