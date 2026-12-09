/**
 * Audio service (OD-08 / OD-28, ADR-007, SRS-FR-014).
 * - Default OFF; never plays without explicit user action.
 * - Uses gentle Web Audio API chimes during spike until licensed audio tracks are selected.
 * - Fails silently & recoverably if Web Audio is unavailable.
 */
class AudioService {
  private ctx: AudioContext | null = null;
  private enabled = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): boolean {
    this.enabled = next;
    if (!next) {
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
      return true;
    } catch {
      this.enabled = false;
      return false;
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
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch {
      // Never block journey on audio errors
    }
  }
}

export const audioService = new AudioService();
