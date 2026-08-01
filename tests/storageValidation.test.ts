import { describe, expect, it } from "vitest";
import { defaultSave, parseSave } from "../src/storage/schema";
describe("save validation", () => {
  it("sanitizes ids, duplicates, stickers and events", () => {
    const save = parseSave({
      version: 2,
      completedStageIds: ["stage-1", "bad", "stage-1"],
      unlockedStageIds: ["stage-2"],
      discoveredNumbers: [2, 2, 21],
      favoriteNumbers: [0, 3, 3],
      viewedNumberEvents: ["cameo", "evil"],
      stickers: { "stage-1": 3, bad: 2, "stage-2": -1 },
    });
    expect(save.completedStageIds).toEqual(["stage-1"]);
    expect(save.discoveredNumbers).toEqual([2]);
    expect(save.favoriteNumbers).toEqual([3]);
    expect(save.viewedNumberEvents).toEqual(["cameo"]);
    expect(save.stickers).toEqual({ "stage-1": 3 });
  });
  it("falls back safely for future-shaped and malformed settings", () =>
    expect(
      parseSave({
        version: 999,
        settings: { assistLevel: "extreme", learningRange: {} },
      }).settings,
    ).toEqual(defaultSave().settings));
  it("round trips valid v2 data", () => {
    const save = defaultSave();
    expect(parseSave(JSON.parse(JSON.stringify(save)))).toEqual(save);
  });
});
