import Phaser from "phaser";
import { NumberCharacterFactory } from "../characters/NumberCharacterFactory";
import type { NumberEventDefinition } from "./NumberEvents";

/** Renders short, passive celebrations; no answer is required to continue. */
export class NumberEventPresenter {
  static show(
    scene: Phaser.Scene,
    event: NumberEventDefinition,
    x = 240,
    y = 105,
  ): void {
    const factory = new NumberCharacterFactory(scene);
    const label = scene.add
      .text(x, y - 45, this.title(event.type), {
        fontFamily: "Arial, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fff",
        stroke: "#17335d",
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    const values = event.eligibleNumbers.slice(
      0,
      event.type === "number-train" ? 5 : 3,
    );
    values.forEach((value, index) => {
      const friend = factory.create({
        value,
        x: x - 70 + index * 70,
        y: y + 28,
        role: "event",
      });
      friend.setScale(value > 10 ? 0.55 : 0.72);
      if (event.type === "number-cameo")
        scene.tweens.add({
          targets: friend,
          angle: { from: -5, to: 5 },
          yoyo: true,
          repeat: 4,
          duration: 180,
        });
      else if (event.type === "number-train")
        scene.tweens.add({
          targets: friend,
          x: "+=25",
          delay: index * 120,
          yoyo: true,
          duration: 700,
        });
      else
        scene.tweens.add({
          targets: friend,
          scale: "+=0.12",
          delay: index * 140,
          yoyo: true,
          repeat: 1,
          duration: 300,
        });
    });
    scene.time.delayedCall(event.durationMs, () => label.setAlpha(0.65));
  }
  private static title(type: NumberEventDefinition["type"]): string {
    return {
      "number-cameo": "숫자 친구가 인사해요!",
      "combine-demo": "친구들이 모여 더 커져요!",
      "number-train": "숫자 기차 출발!",
      "birthday-party": "축하 파티!",
    }[type];
  }
}
