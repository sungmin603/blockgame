import { describe, expect, it } from "vitest";
import { evaluateQuantityMatch } from "../src/game/systems/LearningEngine";

describe("quantity match challenge decisions", () => {
  it("accepts only the character whose block count equals the frame", () => {
    const choices = [3, 4, 5];
    expect(
      choices.filter((choice) => evaluateQuantityMatch(choice, 4)),
    ).toEqual([4]);
  });

  it("does not punish a different quantity", () => {
    expect(evaluateQuantityMatch(3, 4)).toBe(false);
    expect(evaluateQuantityMatch(4, 4)).toBe(true);
  });
});
