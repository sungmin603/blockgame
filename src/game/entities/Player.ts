import Phaser from "phaser";
import { NumberAnimationController } from "../characters/NumberAnimationController";
import { NumberCharacterFactory } from "../characters/NumberCharacterFactory";
import type { CharacterState } from "../characters/NumberCharacterDefinitions";
import { NumberTransformationAnimator } from "../characters/NumberTransformationController";
/** Keeps a stable Arcade body while visual count and animation state change. */
export class Player {
  readonly body: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private visual: Phaser.GameObjects.Container;
  private value: number;
  private facing = -1;
  private readonly animation: NumberAnimationController;
  constructor(
    private readonly scene: Phaser.Scene,
    value: number,
    x: number,
    y: number,
  ) {
    this.value = value;
    this.body = scene.physics.add
      .sprite(x, y, "pixel")
      .setAlpha(0.001)
      .setDragX(700)
      .setMaxVelocity(125, 300);
    this.body.body.setSize(18, 30);
    this.visual = this.createVisual("idle");
    this.animation = new NumberAnimationController((state) =>
      this.replaceVisual(state),
    );
  }
  get numberValue(): number {
    return this.value;
  }
  transformTo(value: number): void {
    const from = this.value;
    NumberTransformationAnimator.play(
      this.scene,
      { type: "add-block", from, amount: value - from, result: value },
      this.body.x,
      this.body.y,
      () => {
        this.value = value;
        this.animation.set("happy");
        this.scene.tweens.add({
          targets: this.visual,
          scale: { from: 0.75, to: 1 },
          duration: 450,
          ease: "Back.Out",
        });
        this.scene.time.delayedCall(700, () => this.animation.set("idle"));
      },
    );
  }
  update(): void {
    this.facing =
      this.body.body.velocity.x < -1
        ? -1
        : this.body.body.velocity.x > 1
          ? 1
          : this.facing;
    this.visual
      .setPosition(this.body.x, this.body.y + 11)
      .setScale(this.facing, 1);
    this.animation.fromMotion(
      this.body.body.velocity.x,
      this.body.body.velocity.y,
      this.body.body.blocked.down,
    );
  }
  private replaceVisual(state: CharacterState): void {
    const { x, y } = this.visual;
    this.visual.destroy(true);
    this.visual = this.createVisual(state)
      .setPosition(x, y)
      .setScale(this.facing, 1);
    if (state === "walk")
      this.scene.tweens.add({
        targets: this.visual,
        angle: { from: -2, to: 2 },
        yoyo: true,
        duration: 110,
      });
    if (state === "jump") this.visual.setAngle(-3 * this.facing);
  }
  private createVisual(state: CharacterState): Phaser.GameObjects.Container {
    return new NumberCharacterFactory(this.scene).create({
      value: this.value,
      x: this.body.x,
      y: this.body.y + 11,
      role: "player",
      state,
    });
  }
}
