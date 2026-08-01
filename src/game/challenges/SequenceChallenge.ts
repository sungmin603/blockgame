import Phaser from "phaser";
import { evaluateSequenceStep } from "../systems/LearningEngine";
import { NumberCharacterFactory } from "../characters/NumberCharacterFactory";

export interface SequenceChallengeOptions {
  sequence: number[];
  startX: number;
  groundY: number;
  onComplete: () => void;
}

/** Non-punitive number pads that guide the child through a sequence. */
export class SequenceChallenge {
  private expectedIndex = 0;
  private lastAttemptAt = Number.NEGATIVE_INFINITY;
  private readonly prompt: Phaser.GameObjects.Text;
  private readonly pads: Phaser.GameObjects.Container[] = [];

  constructor(
    scene: Phaser.Scene,
    player: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody,
    private readonly options: SequenceChallengeOptions,
  ) {
    this.prompt = scene.add
      .text(options.startX + 164, 78, this.promptText(), {
        fontFamily: "Arial, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#17335d",
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    options.sequence.forEach((value, index) => {
      const x = options.startX + index * 82;
      const pad = scene.add.container(x, options.groundY);
      const base = scene.add
        .rectangle(0, 0, 68, 18, 0x4f8dc9)
        .setStrokeStyle(3, 0xffffff);
      const label = scene.add
        .text(0, -2, String(value), {
          fontFamily: "Arial, sans-serif",
          fontSize: "22px",
          fontStyle: "bold",
          color: "#ffffff",
          stroke: "#17335d",
          strokeThickness: 3,
        })
        .setOrigin(0.5);
      pad.add([base, label]);
      this.pads.push(pad);

      const zone = scene.add.zone(x, options.groundY - 24, 62, 52);
      scene.physics.add.existing(zone, true);
      scene.physics.add.overlap(player, zone, () =>
        this.attempt(scene, value, index),
      );
    });

    const factory = new NumberCharacterFactory(scene);
    [6, 7, 8, 9, 10].forEach((value, index) => {
      const friend = factory.create({
        value,
        x: options.startX + 445 + index * 55,
        y: options.groundY,
        role: "event",
      });
      friend.setScale(0.62);
      scene.tweens.add({
        targets: friend,
        y: friend.y - 5,
        yoyo: true,
        repeat: scene.registry.get("reducedMotion") === true ? 0 : -1,
        delay: index * 100,
        duration: 700,
      });
    });
  }

  private attempt(scene: Phaser.Scene, value: number, index: number): void {
    if (this.expectedIndex >= this.options.sequence.length) return;
    if (scene.time.now - this.lastAttemptAt < 500) return;
    this.lastAttemptAt = scene.time.now;

    if (
      evaluateSequenceStep(this.options.sequence, this.expectedIndex, value)
    ) {
      const pad = this.pads[index];
      (pad.first as Phaser.GameObjects.Rectangle).setFillStyle(0x63ce74);
      scene.tweens.add({
        targets: pad,
        y: pad.y - 8,
        yoyo: true,
        duration: 180,
      });
      this.expectedIndex += 1;
      this.prompt.setText(this.promptText());
      if (this.expectedIndex === this.options.sequence.length) {
        this.prompt.setText("차례대로 모두 밟았어요! 🌈");
        this.options.onComplete();
      }
      return;
    }

    const expectedPad = this.pads[this.expectedIndex];
    this.prompt.setText(
      `괜찮아요! ${this.options.sequence[this.expectedIndex]}을 찾아봐요`,
    );
    scene.tweens.add({
      targets: expectedPad,
      scale: 1.14,
      yoyo: true,
      repeat: 2,
      duration: 250,
    });
  }

  private promptText(): string {
    const expected = this.options.sequence[this.expectedIndex];
    return expected === undefined ? "모두 완료!" : `다음 숫자: ${expected}`;
  }
}
