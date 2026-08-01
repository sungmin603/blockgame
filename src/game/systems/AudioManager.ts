export type SoundEffect =
  "jump" | "collect" | "correct" | "sequence" | "transform" | "complete";
const frequencies: Record<SoundEffect, number> = {
  jump: 250,
  collect: 410,
  correct: 540,
  sequence: 620,
  transform: 480,
  complete: 720,
};
/** One lazily-created WebAudio context shared by the whole game. */
export class AudioManager {
  private context?: AudioContext;
  unlock(): void {
    if (!this.context) this.context = new AudioContext();
    if (this.context.state === "suspended") void this.context.resume();
  }
  play(effect: SoundEffect, enabled: boolean): void {
    if (!enabled) return;
    this.unlock();
    const context = this.context;
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequencies[effect];
    oscillator.connect(gain);
    gain.connect(context.destination);
    gain.gain.setValueAtTime(0.04, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.16);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.16);
  }
  get contextCount(): number {
    return this.context ? 1 : 0;
  }
}
export const audioManager = new AudioManager();
