import Phaser from 'phaser';
import { NumberCharacterFactory } from '../characters/NumberCharacterFactory';
import { evaluateQuantityMatch } from '../systems/LearningEngine';
import { drawQuantityFrame } from '../ui/QuantityFrame';

export interface QuantityMatchOptions {
  target: number;
  choices: number[];
  startX: number;
  groundY: number;
  onComplete: () => void;
}

/** Interactive, non-punitive quantity-to-character matching challenge. */
export class QuantityMatchChallenge {
  private completed = false;
  private lastAttemptAt = Number.NEGATIVE_INFINITY;

  constructor(
    private readonly scene: Phaser.Scene,
    player: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody,
    options: QuantityMatchOptions,
  ) {
    const title = scene.add
      .text(options.startX + 105, 82, '점과 같은 블록 친구를 찾아요', {
        fontFamily: 'Arial',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#17335d',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    drawQuantityFrame(scene, options.startX + 78, 108, {
      value: options.target,
      frameType: options.target <= 5 ? 'five-frame' : 'ten-frame',
      filledStyle: 'dot',
    });

    const factory = new NumberCharacterFactory(scene);
    options.choices.forEach((value, index) => {
      const x = options.startX + index * 105;
      const character = factory.create({ value, x, y: options.groundY, role: 'npc' });
      const zone = scene.add.zone(x, options.groundY - 22, 70, 70);
      scene.physics.add.existing(zone, true);
      scene.physics.add.overlap(player, zone, () => {
        if (this.completed || scene.time.now - this.lastAttemptAt < 700) return;
        this.lastAttemptAt = scene.time.now;
        if (evaluateQuantityMatch(value, options.target)) {
          this.completed = true;
          scene.tweens.add({
            targets: character,
            scale: 1.2,
            yoyo: true,
            repeat: 2,
            duration: 220,
          });
          title.setText('맞았어요! 블록을 하나씩 세어봐요 ✨');
          options.onComplete();
        } else {
          scene.tweens.add({
            targets: character,
            x: { from: x - 4, to: x + 4 },
            yoyo: true,
            repeat: 3,
            duration: 70,
          });
          title.setText('괜찮아요. 다시 세어보자!');
          this.pulseCorrect(options.target, options.choices, options.startX);
        }
      });
    });
  }

  private pulseCorrect(target: number, choices: number[], startX: number): void {
    const index = choices.indexOf(target);
    if (index < 0) return;
    const ring = this.scene.add
      .circle(startX + index * 105, 178, 31, 0xffef77, 0.25)
      .setStrokeStyle(3, 0xffef77);
    this.scene.tweens.add({
      targets: ring,
      scale: 1.18,
      alpha: 0,
      duration: 900,
      onComplete: () => ring.destroy(),
    });
  }
}
