export type LearningRange = "one-to-five" | "one-to-ten" | "one-to-twenty";
export type AssistLevel = "full" | "guided" | "light";
export interface SaveData {
  version: 2;
  completedStageIds: string[];
  unlockedStageIds: string[];
  discoveredNumbers: number[];
  favoriteNumbers: number[];
  viewedNumberEvents: string[];
  stickers: Record<string, number>;
  settings: {
    soundEnabled: boolean;
    assistMode: boolean;
    assistLevel: AssistLevel;
    learningRange: LearningRange;
  };
}
const STAGES = new Set(
  Array.from({ length: 6 }, (_, index) => `stage-${index + 1}`),
);
const EVENTS = new Set(["cameo", "combine", "train", "birthday"]);
const unique = <T>(values: T[]) => [...new Set(values)];
export const defaultSave = (): SaveData => ({
  version: 2,
  completedStageIds: [],
  unlockedStageIds: ["stage-1"],
  discoveredNumbers: [1, 2, 3, 4, 5],
  favoriteNumbers: [],
  viewedNumberEvents: [],
  stickers: {},
  settings: {
    soundEnabled: true,
    assistMode: true,
    assistLevel: "full",
    learningRange: "one-to-ten",
  },
});
const record = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
const validStrings = (value: unknown, allowed: Set<string>): string[] =>
  unique(
    Array.isArray(value)
      ? value.filter(
          (item): item is string =>
            typeof item === "string" && allowed.has(item),
        )
      : [],
  );
const validNumbers = (value: unknown): number[] =>
  unique(
    Array.isArray(value)
      ? value.filter(
          (item): item is number =>
            Number.isInteger(item) && item >= 1 && item <= 20,
        )
      : [],
  );
const validStickers = (value: unknown): Record<string, number> => {
  const source = record(value);
  if (!source) return {};
  return Object.fromEntries(
    Object.entries(source)
      .filter(
        ([key, count]) =>
          STAGES.has(key) &&
          Number.isInteger(count) &&
          Number(count) >= 0 &&
          Number(count) <= 3,
      )
      .map(([key, count]) => [key, Number(count)]),
  );
};
export function parseSave(raw: unknown): SaveData {
  const source = record(raw);
  if (!source) return defaultSave();
  const base = defaultSave();
  const settings = record(source.settings) ?? {};
  const v1 = source.version === 1;
  const completed = validStrings(source.completedStageIds, STAGES);
  const unlocked = validStrings(source.unlockedStageIds, STAGES);
  const assistLevel: Set<string> = new Set(["full", "guided", "light"]);
  const learningRange: Set<string> = new Set([
    "one-to-five",
    "one-to-ten",
    "one-to-twenty",
  ]);
  return {
    version: 2,
    completedStageIds: completed,
    unlockedStageIds: unlocked.length
      ? unique(["stage-1", ...unlocked])
      : unique([
          "stage-1",
          ...completed
            .map((id) => `stage-${Math.min(6, Number(id.slice(6)) + 1)}`)
            .filter((id) => STAGES.has(id)),
        ]),
    discoveredNumbers: v1
      ? [1, 2, 3, 4, 5]
      : validNumbers(source.discoveredNumbers),
    favoriteNumbers: validNumbers(source.favoriteNumbers),
    viewedNumberEvents: validStrings(source.viewedNumberEvents, EVENTS),
    stickers: validStickers(source.stickers),
    settings: {
      soundEnabled:
        typeof settings.soundEnabled === "boolean"
          ? settings.soundEnabled
          : base.settings.soundEnabled,
      assistMode:
        typeof settings.assistMode === "boolean"
          ? settings.assistMode
          : base.settings.assistMode,
      assistLevel: assistLevel.has(String(settings.assistLevel))
        ? (settings.assistLevel as AssistLevel)
        : base.settings.assistLevel,
      learningRange: learningRange.has(String(settings.learningRange))
        ? (settings.learningRange as LearningRange)
        : base.settings.learningRange,
    },
  };
}
