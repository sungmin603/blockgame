import Phaser from "phaser";
import { LEVELS } from "../levels/levels";
import type { SaveData } from "../../storage/schema";
import { sceneButton as button, textStyle as txt } from "../ui/theme";
export class StageSelectScene extends Phaser.Scene {
  constructor() {
    super("Select");
  }
  create() {
    this.add
      .text(240, 12, "어디로 모험할까요?", { ...txt, fontSize: "22px" })
      .setOrigin(0.5, 0);
    const save = this.registry.get("save") as SaveData;
    LEVELS.forEach((l, i) => {
      const open = save.unlockedStageIds.includes(l.id),
        done = save.completedStageIds.includes(l.id);
      button(
        this,
        90 + (i % 3) * 150,
        75 + Math.floor(i / 3) * 70,
        `${open ? "" : "🔒 "}${i + 1}. ${l.title}${done ? " ★" : ""}`,
        () => this.scene.start("Game", { stage: i + 1 }),
        open,
      );
    });
    this.input.keyboard?.on("keydown", (event: KeyboardEvent) => {
      const stage = Number(event.key);
      if (
        Number.isInteger(stage) &&
        stage >= 1 &&
        stage <= LEVELS.length &&
        save.unlockedStageIds.includes(LEVELS[stage - 1].id)
      )
        this.scene.start("Game", { stage });
    });
    button(this, 240, 230, "🔢 숫자 갤러리", () => this.scene.start("Gallery"));
    button(this, 42, 25, "⌂", () => this.scene.start("Title"));
  }
}
