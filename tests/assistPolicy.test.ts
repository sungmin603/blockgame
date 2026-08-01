import { describe, expect, it } from "vitest";
import { getAssistPolicy } from "../src/game/systems/AssistPolicy";
describe("assist policy", () => {
  it("full gives immediate maximum help", () =>
    expect(getAssistPolicy("full")).toMatchObject({
      choiceLimit: 2,
      pulseInitially: true,
      wrongAttemptsBeforeHint: 0,
    }));
  it("guided waits for one retry", () =>
    expect(getAssistPolicy("guided").wrongAttemptsBeforeHint).toBe(1));
  it("light waits for two retries", () =>
    expect(getAssistPolicy("light")).toMatchObject({
      choiceLimit: 4,
      autoCount: false,
      wrongAttemptsBeforeHint: 2,
    }));
});
