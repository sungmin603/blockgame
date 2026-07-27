import Phaser from 'phaser';
import { NumberCharacterFactory } from '../characters/NumberCharacterFactory';

/** Keeps a stable Arcade body while the visible block count changes. */
export class Player {
  readonly body: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private visual: Phaser.GameObjects.Container;
  private value: number;

  constructor(
    private readonly scene: Phaser.Scene,
    value: number,
    x: number,
    y: number,
  ) {
    this.value = value;
    this.body = scene.physics.add
      .sprite(x, y, 'pixel')
      .setAlpha(0.001)
      .setDragX(700)
      .setMaxVelocity(125, 300);
    this.body.body.setSize(18, 30);
    this.visual = this.createVisual();
  }

  get numberValue(): number {
    return this.value;
  }

  /** Rebuilds the procedural body so its unit-block count always matches the value. */
  transformTo(value: number): void {
    this.value = value;
    this.visual.destroy(true);
    this.visual = this.createVisual();
    this.scene.tweens.add({
      targets: this.visual,
      scale: { from: 0.75, to: 1 },
      duration: 450,
      ease: 'Back.Out',
    });
  }

  update(): void {
    this.visual.setPosition(this.body.x, this.body.y + 11);
    this.visual.setScale(this.body.body.velocity.x < -1 ? -1 : 1, 1);
  }

  private createVisual(): Phaser.GameObjects.Container {
    return new NumberCharacterFactory(this.scene).create({
      value: this.value,
      x: this.body.x,
      y: this.body.y + 11,
      role: 'player',
    });
  }
}
