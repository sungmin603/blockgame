import Phaser from "phaser";
import { NumberCharacterFactory } from "../characters/NumberCharacterFactory";
import { NumberBlockRenderer } from "../characters/NumberBlockRenderer";
import { getNumberCharacterDefinition } from "../characters/NumberCharacterDefinitions";
import { GALLERY_STATES } from "../characters/NumberAnimationController";
import { drawQuantityFrame } from "../ui/QuantityFrame";
import type { SaveData } from "../../storage/schema";
import { sceneButton as button, textStyle as txt } from "../ui/theme";
export class GalleryScene extends Phaser.Scene {
  constructor() {
    super("Gallery");
  }
  create() {
    const heading = this.add
      .text(240, 8, "숫자 갤러리 1–20", { ...txt, fontSize: "20px" })
      .setOrigin(0.5, 0);
    const save = this.registry.get("save") as SaveData,
      f = new NumberCharacterFactory(this);
    for (let n = 1; n <= 20; n++) {
      const x = 35 + ((n - 1) % 10) * 46,
        y = 70 + Math.floor((n - 1) / 10) * 105,
        open = save.discoveredNumbers.includes(n) || n <= 5;
      const card = this.add.rectangle(
        x,
        y,
        41,
        84,
        open ? 0x254f72 : 0x30405a,
        0.9,
      );
      if (open) {
        let c = f.create({ value: n, x, y: y + 18, role: "npc" });
        c.setScale(n > 10 ? 0.58 : 0.7);
        drawQuantityFrame(this, x - 23, y + 50, {
          value: n,
          frameType:
            n <= 5 ? "five-frame" : n <= 10 ? "ten-frame" : "double-ten-frame",
          filledStyle: "dot",
        }).setScale(0.34);
        card.setInteractive({ useHandCursor: true }).on("pointerdown", () => {
          const states =
            n <= 10 ? GALLERY_STATES : (["idle", "celebrate"] as const);
          const stateIndex =
            (Number(card.getData("stateIndex")) + 1) % states.length;
          card.setData("stateIndex", stateIndex);
          const state = states[stateIndex];
          c.destroy(true);
          c = f
            .create({ value: n, x, y: y + 18, role: "npc", state })
            .setScale(n > 10 ? 0.58 : 0.7);
          heading.setText(`${n} 친구 · ${state} · ${n}개 블록!`);
          this.tweens.add({
            targets: c,
            scale: n > 10 ? 0.7 : 0.86,
            angle: { from: -3, to: 3 },
            yoyo: true,
            repeat: 2,
            duration: 260,
          });
          card.setStrokeStyle(3, 0xffe66d);
          const columns = Math.ceil(Math.sqrt(n));
          const alternate = NumberBlockRenderer.draw(
            this,
            {
              ...getNumberCharacterDefinition(n),
              layout: {
                type: "custom",
                cells: Array.from({ length: n }, (_, index) => ({
                  x: index % columns,
                  y: Math.floor(index / columns),
                })),
              },
            },
            "happy",
          )
            .setPosition(x, y + 18)
            .setScale(n > 10 ? 0.48 : 0.62)
            .setAlpha(0);
          this.tweens.add({
            targets: alternate,
            alpha: 1,
            duration: 350,
            delay: 500,
          });
          c.setAlpha(0.18);
          this.time.delayedCall(1500, () => {
            alternate.destroy(true);
            c.setAlpha(1);
            card.setStrokeStyle();
          });
        });
      } else
        this.add.text(x, y, "?", { ...txt, fontSize: "24px" }).setOrigin(0.5);
    }
    button(this, 42, 245, "← 뒤로", () => this.scene.start("Select"));
  }
}
