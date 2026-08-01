import { describe, expect, it } from "vitest";
import { LEVELS } from "../src/game/levels/levels";
import { makesTen } from "../src/game/systems/LearningEngine";

const expectedTypes = [
  "add-one",
  "quantity-match",
  "sequence",
  "five-and-more",
  "make-ten",
  "festival",
];
describe("완성된 학습 단계 데이터", () => {
  it("여섯 단계가 고유 challenge를 가진다", () => {
    expect(LEVELS).toHaveLength(6);
    expect(LEVELS.map((level) => level.challenge.type)).toEqual(expectedTypes);
  });
  it("Stage 5의 모든 제안 조합이 10을 만든다", () => {
    const challenge = LEVELS[4].challenge;
    expect(challenge.type).toBe("make-ten");
    if (challenge.type === "make-ten") {
      expect(challenge.pairs).toHaveLength(5);
      expect(challenge.pairs.every(([a, b]) => makesTen(a, b))).toBe(true);
    }
  });
  it("Stage 6은 문제 정답 없이 세 명을 만나면 된다", () => {
    expect(LEVELS[5].challenge).toEqual({ type: "festival", meet: 3 });
  });
});
