import type { SaveData } from "../../storage/schema";
export const unlockAfter = (save: SaveData, stage: number): SaveData => {
  const id = `stage-${stage}`,
    next = `stage-${Math.min(6, stage + 1)}`;
  return {
    ...save,
    completedStageIds: [...new Set([...save.completedStageIds, id])],
    unlockedStageIds: [...new Set([...save.unlockedStageIds, next])],
    discoveredNumbers: [
      ...new Set([
        ...save.discoveredNumbers,
        ...Array.from({ length: Math.min(20, stage * 3) }, (_, i) => i + 1),
      ]),
    ],
    stickers: { ...save.stickers, [id]: 3 },
  };
};
export const galleryUnlocked = (n: number, s: SaveData) =>
  s.discoveredNumbers.includes(n) || n <= 5;
