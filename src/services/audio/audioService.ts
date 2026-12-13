import type { ZoneId } from '../../content/types';

/**
 * Storybook Music-Box Audio Service (OD-08 / OD-28, ADR-007, SRS-FR-014).
 * - Default OFF; never produces sound until explicitly toggled on by the user.
 * - Plays a gentle, per-zone pentatonic music-box / warm pad loop via Web Audio API
 *   (zero external MP3 license risks, 100% offline PWA safe).
 * - Auto-suspends cleanly when tab is hidden or app is paused.
 */

interface ZoneMelody {
  tempoMs: number;
  notes: readonly number[];
  padChord: readonly number[];
}

const ZONE_MELODIES: Record<ZoneId, ZoneMelody> = {
  'z0-pelataran': {
    // Warm C major lullaby
    tempoMs: 760,
    notes: [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 392.0],
    padChord: [261.63, 329.63],
  },
  'z1-taman-bunga': {
    // Bright G major spring garden
    tempoMs: 680,
    notes: [587.33, 739.99, 783.99, 987.77, 880.0, 783.99, 659.25, 587.33],
    padChord: [293.66, 392.0],
  },
  'z2-danau-awan': {
    // Airy F lydian cloud drift
    tempoMs: 880,
    notes: [523.25, 659.25, 698.46, 880.0, 783.99, 659.25, 523.25, 440.0],
    padChord: [261.63, 349.23],
  },
  'z3-hutan-lentera': {
    // Cozy twilight D minor / F major glow
    tempoMs: 900,
    notes: [440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0, 349.23],
    padChord: [220.0, 293.66],
  },
  'z4-kastel-harapan': {
    // Gentle Eb major royal bell
    tempoMs: 800,
    notes: [466.16, 622.25, 698.46, 783.99, 698.46, 622.25, 587.33, 466.16],
    padChord: [233.08, 311.13],
  },
  'z5-puncak-rahasia': {
    // Intimate warm birthday summit motif
    tempoMs: 840,
    notes: [523.25, 523.25, 587.33, 523.25, 698.46, 659.25, 523.25, 783.99],
    padChord: [261.63, 392.0],
  },
};

class AudioService {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private paused = false;
  private zoneId: ZoneId = 'z0-pelataran';
  private loopTimer: number | null = null;
  private noteIndex = 0;
  private lastFootstepAt = 0;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setZone(zoneId: ZoneId): void {
    if (this.zoneId === zoneId) return;
    this.zoneId = zoneId;
    this.noteIndex = 0;
    if (this.enabled && !this.paused) {
      this.restartBgmLoop();
    }
  }

  public setPaused(nextPaused: boolean): void {
    this.paused = nextPaused;
    if (!this.enabled) return;
    if (nextPaused) {
      this.stopBgmLoop();
      if (this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => {});
      }
    } else {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      this.restartBgmLoop();
    }
  }

  public setEnabled(next: boolean): boolean {
    this.enabled = next;
    if (!next) {
      this.stopBgmLoop();
      if (this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => {});
      }
      return false;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        this.enabled = false;
        return false;
      }
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      this.playChime('toggle');
      if (!this.paused) {
        this.restartBgmLoop();
      }
      return true;
    } catch {
      this.enabled = false;
      return false;
    }
  }

  private stopBgmLoop(): void {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  private restartBgmLoop(): void {
    this.stopBgmLoop();
    if (!this.enabled || this.paused || !this.ctx) return;
    const melody = ZONE_MELODIES[this.zoneId];
    const playStep = () => {
      if (!this.enabled || this.paused || !this.ctx || this.ctx.state !== 'running') return;
      const freq = melody.notes[this.noteIndex % melody.notes.length];
      this.playMusicBoxNote(freq, 0.024, 1.05);
      // Warm harmonic pad every 4th beat
      if (this.noteIndex % 4 === 0) {
        for (const pf of melody.padChord) {
          this.playMusicBoxNote(pf, 0.011, 2.2, 'triangle');
        }
      }
      this.noteIndex = (this.noteIndex + 1) % melody.notes.length;
    };
    this.loopTimer = window.setInterval(playStep, melody.tempoMs);
  }

  private playMusicBoxNote(
    freq: number,
    peakGain: number,
    durationSec: number,
    wave: OscillatorType = 'sine',
  ): void {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.04);
    } catch {
      // Never block journey on audio errors
    }
  }

  public playFootstep(): void {
    if (!this.enabled || this.paused || !this.ctx || this.ctx.state !== 'running') return;
    const nowMs = performance.now();
    if (nowMs - this.lastFootstepAt < 290) return;
    this.lastFootstepAt = nowMs;
    const pitch = 185 + ((Math.floor(nowMs) % 5) * 14);
    this.playMusicBoxNote(pitch, 0.012, 0.075, 'triangle');
  }

  public playEmote(): void {
    if (!this.enabled || !this.ctx) return;
    const notes = [587.33, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      window.setTimeout(() => this.playMusicBoxNote(f, 0.036, 0.34, 'sine'), idx * 70);
    });
  }

  public playLanternChime(stepIndex: number): void {
    if (!this.enabled || !this.ctx) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const base = scale[stepIndex % scale.length];
    this.playMusicBoxNote(base, 0.032, 0.85, 'sine');
    window.setTimeout(() => this.playMusicBoxNote(base * 1.5, 0.018, 0.9, 'triangle'), 120);
  }

  public playBirthdayChord(): void {
    if (!this.enabled || !this.ctx) return;
    // Gentle warm birthday lullaby motif (C-C-D-C-F-E) on music-box sine
    const notes: Array<[number, number]> = [
      [523.25, 0],
      [523.25, 220],
      [587.33, 460],
      [523.25, 820],
      [698.46, 1180],
      [659.25, 1580],
    ];
    for (const [freq, delay] of notes) {
      window.setTimeout(() => this.playMusicBoxNote(freq, 0.036, 1.05, 'sine'), delay);
    }
  }

  public playChime(kind: 'toggle' | 'discover' | 'zone' = 'discover'): void {
    if (!this.enabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const freqs =
        kind === 'discover'
          ? [523.25, 659.25]
          : kind === 'zone'
            ? [440, 587.33]
            : [493.88, 587.33];

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqs[0], now);
      osc.frequency.exponentialRampToValueAtTime(freqs[1], now + 0.14);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.34);
    } catch {
      // Never block journey on audio errors
    }
  }
}

export const audioService = new AudioService();
