import { resolveLayout } from "./layouts/predefinedLayouts";
import type { NumberBlockLayout } from "./layouts/layoutTypes";
export type CharacterRole = "player" | "npc" | "event";
export type CharacterState =
  "idle" | "walk" | "jump" | "happy" | "thinking" | "surprised" | "celebrate";
export interface NumberCharacterDefinition {
  value: number;
  displayName: string;
  primaryColor: number;
  secondaryColors: number[];
  layout: NumberBlockLayout;
  personality: string;
  preferredRoles: CharacterRole[];
  faceStyle: "round" | "bright" | "clever";
  animationStyle: "bounce" | "sway" | "march";
}
const colors = [
  0xe94b4b, 0xf58b35, 0xf5d547, 0x55b95f, 0x42c7cf, 0x9055c7, 0x58aee8,
  0xd94d91, 0x77828c, 0xf6f2e8,
];
export const NUMBER_DEFINITIONS: NumberCharacterDefinition[] = Array.from(
  { length: 20 },
  (_, i) => ({
    value: i + 1,
    displayName: `${i + 1} 친구`,
    primaryColor: colors[i % 10],
    secondaryColors:
      i === 6
        ? [0xe94b4b, 0xf5d547, 0x55b95f, 0x58aee8]
        : [colors[(i + 4) % 10]],
    layout: resolveLayout(i + 1),
    personality: [
      "호기심",
      "다정함",
      "활발함",
      "정돈",
      "리듬",
      "장난",
      "행운",
      "힘",
      "영리",
      "리더",
    ][i % 10],
    preferredRoles: i < 10 ? ["player", "npc"] : ["npc", "event"],
    faceStyle: i % 3 === 0 ? "clever" : i % 2 === 0 ? "bright" : "round",
    animationStyle: i % 3 === 0 ? "march" : i % 2 === 0 ? "sway" : "bounce",
  }),
);
export function getNumberCharacterDefinition(v: number) {
  const d = NUMBER_DEFINITIONS[v - 1];
  if (!d) throw new RangeError("number must be 1–20");
  return d;
}
