import Phaser from "phaser";
import { NumberCharacterFactory } from "../characters/NumberCharacterFactory";
import type { SaveData } from "../../storage/schema";
import { sceneButton as button, textStyle as txt } from "../ui/theme";
export class TitleScene extends Phaser.Scene {
  constructor() {
    super("Title");
  }
  create() {
    this.add
      .text(240, 36, "BLOCK BUDDY\nADVENTURE", {
        ...txt,
        fontSize: "25px",
        align: "center",
      })
      .setOrigin(0.5, 0);
    const f = new NumberCharacterFactory(this);
    [1, 2, 3].forEach((v, i) =>
      f.create({ value: v, x: 190 + i * 50, y: 150, role: "npc" }),
    );
    const save = this.registry.get("save") as SaveData;
    button(this, 240, 178, "▶ 시작", () => this.scene.start("Select"));
    button(
      this,
      240,
      216,
      "이어하기",
      () => this.scene.start("Select"),
      save.completedStageIds.length > 0,
    );
    button(this, 406, 30, "⚙ 설정", () => this.scene.start("Settings"));
    button(this, 406, 70, "👪 보호자", () =>
      this.scene.start("ParentProgress"),
    );
    this.input.keyboard?.once("keydown-ENTER", () =>
      this.scene.start("Select"),
    );
    this.input.keyboard?.once("keydown-S", () => this.scene.start("Settings"));
    this.input.keyboard?.once("keydown-P", () =>
      this.scene.start("ParentProgress"),
    );
  }
}
