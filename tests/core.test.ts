import { describe, expect, it } from "vitest";
import {
  evaluateComposeNumber,
  evaluateQuantityMatch,
  evaluateSequenceStep,
  makesTen,
  numberAllowed,
} from "../src/game/systems/LearningEngine";
import { NUMBER_DEFINITIONS } from "../src/game/characters/NumberCharacterDefinitions";
import { layoutCells } from "../src/game/characters/layouts/layoutTypes";
import { validateTransformation } from "../src/game/characters/NumberTransformationController";
import { defaultSave, parseSave } from "../src/storage/schema";
import {
  galleryUnlocked,
  unlockAfter,
} from "../src/game/systems/ProgressManager";
import {
  eventsForMaximum,
  NUMBER_EVENTS,
} from "../src/game/events/NumberEvents";
describe("학습 엔진", () => {
  it("조합, 수량, 순서를 판정한다", () => {
    expect(evaluateComposeNumber(1, 1, 2)).toBe(true);
    expect(evaluateQuantityMatch(3, 3)).toBe(true);
    expect(evaluateSequenceStep([1, 2, 3], 1, 2)).toBe(true);
  });
  it("10의 모든 짝을 허용한다", () => {
    for (let n = 1; n < 10; n++) expect(makesTen(n, 10 - n)).toBe(true);
  });
  it("학습 범위를 제한한다", () => {
    expect(numberAllowed(6, "one-to-five")).toBe(false);
    expect(numberAllowed(20, "one-to-twenty")).toBe(true);
  });
});
describe("캐릭터", () => {
  it("1~20 정의와 정확한 블록 수를 가진다", () => {
    expect(NUMBER_DEFINITIONS).toHaveLength(20);
    NUMBER_DEFINITIONS.forEach((d) =>
      expect(layoutCells(d.layout)).toHaveLength(d.value),
    );
  });
  it("합치기와 나누기를 검증한다", () => {
    expect(
      validateTransformation({ type: "combine", values: [2, 3], result: 5 }),
    ).toBe(true);
    expect(
      validateTransformation({ type: "split", source: 5, results: [2, 3] }),
    ).toBe(true);
  });
});
describe("저장과 진행", () => {
  it("기본값과 해금을 만든다", () => {
    const s = defaultSave();
    expect(s.version).toBe(2);
    expect(unlockAfter(s, 1).unlockedStageIds).toContain("stage-2");
  });
  it("v1을 v2로 마이그레이션한다", () => {
    expect(
      parseSave({
        version: 1,
        completedStageIds: ["stage-1"],
        settings: { soundEnabled: false },
      }),
    ).toMatchObject({ version: 2, discoveredNumbers: [1, 2, 3, 4, 5] });
  });
  it("손상 데이터와 범위 밖 숫자를 복구한다", () => {
    expect(parseSave("bad")).toEqual(defaultSave());
    expect(
      parseSave({ version: 2, discoveredNumbers: [0, 4, 21] })
        .discoveredNumbers,
    ).toEqual([4]);
  });
  it("갤러리를 해금한다", () =>
    expect(galleryUnlocked(4, defaultSave())).toBe(true));
});
it("큰 숫자 이벤트는 관람형이다", () =>
  expect(
    NUMBER_EVENTS.filter((e) => e.eligibleNumbers.some((n) => n > 10)).every(
      (e) => e.passive,
    ),
  ).toBe(true));
it("보호자 학습 범위로 이벤트 숫자를 제한한다", () => {
  expect(
    eventsForMaximum(5)
      .flatMap((e) => e.eligibleNumbers)
      .every((n) => n <= 5),
  ).toBe(true);
  expect(eventsForMaximum(20).some((e) => e.eligibleNumbers.includes(20))).toBe(
    true,
  );
});
