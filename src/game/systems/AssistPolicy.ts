import type { AssistLevel } from "../../storage/schema";
export interface AssistPolicy {
  choiceLimit: number;
  hintDelayMs: number;
  pulseInitially: boolean;
  autoCount: boolean;
  wrongAttemptsBeforeHint: number;
}
export function getAssistPolicy(level: AssistLevel): AssistPolicy {
  if (level === "full")
    return {
      choiceLimit: 2,
      hintDelayMs: 1800,
      pulseInitially: true,
      autoCount: true,
      wrongAttemptsBeforeHint: 0,
    };
  if (level === "guided")
    return {
      choiceLimit: 3,
      hintDelayMs: 5000,
      pulseInitially: false,
      autoCount: true,
      wrongAttemptsBeforeHint: 1,
    };
  return {
    choiceLimit: 4,
    hintDelayMs: 7000,
    pulseInitially: false,
    autoCount: false,
    wrongAttemptsBeforeHint: 2,
  };
}
