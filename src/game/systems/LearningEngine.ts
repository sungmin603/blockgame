import type { LearningRange } from "../../storage/schema";
export const evaluateComposeNumber = (
  start: number,
  count: number,
  target: number,
) => start + count === target;
export const evaluateQuantityMatch = (choice: number, target: number) =>
  choice === target;
export const evaluateSequenceStep = (
  sequence: number[],
  index: number,
  value: number,
) => sequence[index] === value;
export const makesTen = (a: number, b: number) => a + b === 10;
export const maxForRange = (r: LearningRange) =>
  r === "one-to-five" ? 5 : r === "one-to-ten" ? 10 : 20;
export const numberAllowed = (n: number, r: LearningRange) =>
  n >= 1 && n <= maxForRange(r);
