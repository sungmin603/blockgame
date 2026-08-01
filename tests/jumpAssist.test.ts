import { describe, expect, it } from "vitest";
import { JumpAssist } from "../src/game/systems/JumpAssist";

describe("JumpAssist", () => {
  it("accepts a buffered request when landing shortly afterward", () => {
    const assist = new JumpAssist(130, 160);
    assist.request(100);
    assist.updateGrounded(220, true);
    expect(assist.consume(220)).toBe(true);
  });

  it("allows coyote time but expires old requests", () => {
    const assist = new JumpAssist(130, 160);
    assist.updateGrounded(100, true);
    assist.request(210);
    expect(assist.consume(210)).toBe(true);
    assist.request(400);
    expect(assist.consume(400)).toBe(false);
  });
});
