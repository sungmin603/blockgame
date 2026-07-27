/** Phaser-independent coyote-time and jump-buffer state machine. */
export class JumpAssist {
  private lastGroundedAt = Number.NEGATIVE_INFINITY;
  private requestedAt = Number.NEGATIVE_INFINITY;

  constructor(
    private readonly coyoteMs = 130,
    private readonly bufferMs = 160,
  ) {}

  updateGrounded(now: number, grounded: boolean): void {
    if (grounded) this.lastGroundedAt = now;
  }

  request(now: number): void {
    this.requestedAt = now;
  }

  consume(now: number): boolean {
    const allowed =
      now - this.lastGroundedAt <= this.coyoteMs &&
      now - this.requestedAt <= this.bufferMs;
    if (allowed) this.requestedAt = Number.NEGATIVE_INFINITY;
    return allowed;
  }
}
