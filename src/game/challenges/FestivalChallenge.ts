import Phaser from "phaser";
import { NumberCharacterFactory } from "../characters/NumberCharacterFactory";

export interface FestivalOptions {
  values: number[];
  required: number;
  startX: number;
  groundY: number;
  onComplete: () => void;
}

/** Passive large-number encounters; touching friends only observes and counts them. */
export class FestivalChallenge {
  private readonly met = new Set<number>();
  constructor(
    scene: Phaser.Scene,
    player: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody,
    options: FestivalOptions,
  ) {
    const factory = new NumberCharacterFactory(scene);
    const title = scene.add
      .text(
        options.startX + 300,
        65,
        `큰 숫자 친구 ${options.required}명을 만나봐요`,
        {
          fontFamily: "Arial, sans-serif",
          fontSize: "16px",
          fontStyle: "bold",
          color: "#fff",
          stroke: "#17335d",
          strokeThickness: 4,
        },
      )
      .setOrigin(0.5);
    options.values.forEach((value, index) => {
      const x = options.startX + index * 130;
      const friend = factory.create({
        value,
        x,
        y: options.groundY,
        role: "event",
      });
      friend.setScale(0.78);
      const zone = scene.add.zone(x, options.groundY - 30, 82, 78);
      scene.physics.add.existing(zone, true);
      scene.physics.add.overlap(player, zone, () => {
        if (this.met.has(value)) return;
        this.met.add(value);
        title.setText(
          `${value}! 몸에 ${value}칸이 있어요 (${this.met.size}/${options.required})`,
        );
        scene.tweens.add({
          targets: friend,
          angle: { from: -4, to: 4 },
          yoyo: true,
          repeat: 3,
          duration: 130,
        });
        if (this.met.size === options.required) {
          title.setText("큰 숫자 친구들을 만났어요! 퍼레이드 출발!");
          options.values.forEach((_, i) =>
            scene.time.delayedCall(i * 120, () =>
              scene.tweens.add({
                targets: factory.create({
                  value: options.values[i],
                  x: options.startX + 250 + i * 45,
                  y: 125,
                  role: "event",
                }),
                x: "+=80",
                duration: 1000,
              }),
            ),
          );
          scene.time.delayedCall(1400, options.onComplete);
        }
      });
    });
  }
}
