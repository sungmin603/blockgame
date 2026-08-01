import Phaser from "phaser";
import { NUMBER_EVENTS } from "../events/NumberEvents";
import { NumberEventPresenter } from "../events/NumberEventPresenter";
import { saveProgress } from "../../storage/localStorageAdapter";
import type { SaveData } from "../../storage/schema";
import { sceneButton as button, textStyle as txt } from "../ui/theme";
import type { GameSceneData as GameData } from "./types";
export class ResultScene extends Phaser.Scene {
  constructor() {
    super("Result");
  }
  create(d: GameData) {
    this.add
      .text(240, 35, "🎉 정말 잘했어요! 🎉", { ...txt, fontSize: "25px" })
      .setOrigin(0.5);
    this.add
      .text(240, 88, `${d.stage}단계 완료\n스티커 ★★★`, {
        ...txt,
        fontSize: "20px",
        align: "center",
      })
      .setOrigin(0.5);
    const event = NUMBER_EVENTS[(d.stage - 1) % NUMBER_EVENTS.length];
    NumberEventPresenter.show(this, event, 365, 112);
    const current = this.registry.get("save") as SaveData;
    if (!current.viewedNumberEvents.includes(event.id)) {
      const updated = {
        ...current,
        viewedNumberEvents: [...current.viewedNumberEvents, event.id],
      };
      this.registry.set("save", updated);
      saveProgress(updated);
    }
    button(this, 150, 145, "다시 하기", () => this.scene.start("Game", d));
    if (d.stage < 6)
      button(this, 150, 185, "다음 단계", () =>
        this.scene.start("Game", { stage: d.stage + 1 }),
      );
    button(this, 150, 225, "단계 선택", () => this.scene.start("Select"));
  }
}
