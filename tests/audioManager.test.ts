import { afterEach, expect, it, vi } from "vitest";
import { AudioManager } from "../src/game/systems/AudioManager";
const original = globalThis.AudioContext;
afterEach(() => {
  globalThis.AudioContext = original;
});
it("does not create an audio context while sound is disabled", () => {
  const manager = new AudioManager();
  globalThis.AudioContext = vi.fn() as unknown as typeof AudioContext;
  manager.play("jump", false);
  expect(manager.contextCount).toBe(0);
});
it("reuses one audio context for repeated effects", () => {
  const oscillator = {
    frequency: { value: 0 },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };
  const gain = {
    gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
    connect: vi.fn(),
  };
  const Context = vi.fn(function MockAudioContext() {
    return {
      state: "running",
      currentTime: 0,
      destination: {},
      createOscillator: () => oscillator,
      createGain: () => gain,
      resume: vi.fn(),
    };
  });
  globalThis.AudioContext = Context as unknown as typeof AudioContext;
  const manager = new AudioManager();
  manager.play("jump", true);
  manager.play("correct", true);
  expect(Context).toHaveBeenCalledTimes(1);
  expect(manager.contextCount).toBe(1);
  expect(oscillator.start).toHaveBeenCalledTimes(2);
});
