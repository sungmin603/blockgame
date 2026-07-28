import Phaser from "phaser";
import { NumberCharacterFactory } from "../characters/NumberCharacterFactory";
import { makesTen } from "../systems/LearningEngine";

export interface MakeTenOptions {
  pairs: number[][];
  startX: number;
  groundY: number;
  onComplete: () => void;
}

/** Lets the child choose any valid pair, then rearranges ten visible blocks into a bridge. */
export class MakeTenChallenge {
  private complete = false;
  private lastAttemptAt = Number.NEGATIVE_INFINITY;
  constructor(
    scene: Phaser.Scene,
    player: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody,
    options: MakeTenOptions,
  ) {
    const title = scene.add
      .text(options.startX + 220, 70, "둘이 모여 10이 되는 친구를 만나봐요", {
        fontFamily: "Arial, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#fff",
        stroke: "#17335d",
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    const factory = new NumberCharacterFactory(scene);
    options.pairs.forEach((pair, index) => {
      const [a, b] = pair;
      const x = options.startX + index * 92;
      const group = scene.add.container(x, options.groundY);
      const left = factory.create({
        value: a,
        x: x - 20,
        y: options.groundY,
        role: "npc",
      });
      const right = factory.create({
        value: b,
        x: x + 20,
        y: options.groundY,
        role: "npc",
      });
      left.setScale(0.58);
      right.setScale(0.58);
      group.add(
        scene.add
          .text(0, -58, `${a}+${b}`, {
            fontSize: "15px",
            fontStyle: "bold",
            color: "#fff",
            stroke: "#17335d",
            strokeThickness: 3,
          })
          .setOrigin(0.5),
      );
      const zone = scene.add.zone(x, options.groundY - 25, 76, 65);
      scene.physics.add.existing(zone, true);
      scene.physics.add.overlap(player, zone, () => {
        if (this.complete || scene.time.now - this.lastAttemptAt < 650) return;
        this.lastAttemptAt = scene.time.now;
        if (!makesTen(a, b)) {
          title.setText("다시 세어보자");
          return;
        }
        this.complete = true;
        title.setText(`${a}와 ${b}, 모두 10칸! 다리가 생겼어요`);
        for (let i = 0; i < 10; i++) {
          const block = scene.add
            .rectangle(options.startX + 80 + i * 22, 150, 20, 12, 0xffd34d)
            .setStrokeStyle(2, 0x8a5a20)
            .setScale(0);
          scene.tweens.add({
            targets: block,
            scale: 1,
            delay: i * 90,
            duration: 220,
          });
        }
        scene.time.delayedCall(1100, options.onComplete);
      });
    });
  }
}
