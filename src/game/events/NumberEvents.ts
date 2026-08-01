export type NumberEventType =
  "number-cameo" | "combine-demo" | "number-train" | "birthday-party";
export interface NumberEventDefinition {
  id: string;
  type: NumberEventType;
  eligibleNumbers: number[];
  durationMs: number;
  passive: boolean;
}
export const NUMBER_EVENTS: NumberEventDefinition[] = [
  {
    id: "cameo",
    type: "number-cameo",
    eligibleNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    durationMs: 2500,
    passive: true,
  },
  {
    id: "combine",
    type: "combine-demo",
    eligibleNumbers: [2, 3, 5],
    durationMs: 3500,
    passive: true,
  },
  {
    id: "train",
    type: "number-train",
    eligibleNumbers: [11, 12, 13, 14, 15],
    durationMs: 4000,
    passive: true,
  },
  {
    id: "birthday",
    type: "birthday-party",
    eligibleNumbers: [10, 15, 20],
    durationMs: 4000,
    passive: true,
  },
];

/** Returns safe, passive events with numbers capped by the parent's learning range. */
export function eventsForMaximum(
  maximum: 5 | 10 | 20,
): NumberEventDefinition[] {
  return NUMBER_EVENTS.map((event) => ({
    ...event,
    eligibleNumbers: event.eligibleNumbers.filter(
      (number) => number <= maximum,
    ),
  })).filter((event) => event.passive && event.eligibleNumbers.length > 0);
}
