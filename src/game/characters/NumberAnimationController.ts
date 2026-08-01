import type { CharacterState } from "./NumberCharacterDefinitions";
/** Low-frame state machine shared by player and gallery previews. */
export class NumberAnimationController {
  private state: CharacterState = "idle";
  constructor(private readonly onChange: (state: CharacterState) => void) {}
  set(next: CharacterState): void {
    if (next === this.state) return;
    this.state = next;
    this.onChange(next);
  }
  get current(): CharacterState {
    return this.state;
  }
  fromMotion(velocityX: number, velocityY: number, grounded: boolean): void {
    this.set(!grounded ? "jump" : Math.abs(velocityX) > 4 ? "walk" : "idle");
  }
}
export const GALLERY_STATES: CharacterState[] = [
  "idle",
  "walk",
  "jump",
  "happy",
  "thinking",
  "surprised",
  "celebrate",
];
