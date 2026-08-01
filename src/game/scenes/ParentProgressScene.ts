import Phaser from "phaser";
import { loadSave, saveProgress } from "../../storage/localStorageAdapter";
import { defaultSave, type SaveData } from "../../storage/schema";
import { NumberEventPresenter } from "../events/NumberEventPresenter";
import { NUMBER_EVENTS } from "../events/NumberEvents";
const style = {
  fontFamily: "Arial, sans-serif",
  fontStyle: "bold",
  color: "#fff",
  stroke: "#17335d",
  strokeThickness: 3,
};
/** Local-only parent view protected by a deliberate press-and-hold gesture. */
export class ParentProgressScene extends Phaser.Scene {
  private save!: SaveData;
  constructor() {
    super("ParentProgress");
  }
  create(): void {
    this.save = loadSave();
    this.add
      .text(240, 38, "보호자 메뉴", { ...style, fontSize: "25px" })
      .setOrigin(0.5);
    const gate = this.add
      .text(240, 135, "1.2초 동안 누르고 있어요", {
        ...style,
        fontSize: "18px",
        backgroundColor: "#2c7a68",
        padding: { x: 18, y: 12 },
      })
      .setOrigin(0.5)
      .setInteractive();
    let timer: Phaser.Time.TimerEvent | undefined;
    gate.on("pointerdown", () => {
      timer = this.time.delayedCall(1200, () => this.showProgress());
    });
    const cancel = () => {
      timer?.remove(false);
      timer = undefined;
    };
    gate.on("pointerup", cancel).on("pointerout", cancel);
    this.add
      .text(24, 238, "←", { ...style, fontSize: "25px" })
      .setInteractive()
      .on("pointerdown", () => this.scene.start("Title"));
  }
  private showProgress(): void {
    this.children.removeAll(true);
    this.add
      .text(240, 10, "보호자 진행 보기", { ...style, fontSize: "20px" })
      .setOrigin(0.5, 0);
    this.add.text(
      20,
      42,
      `완료 단계 ${this.save.completedStageIds.length}/6  ·  발견 숫자 ${this.save.discoveredNumbers.length}/20\n스티커 ${Object.values(this.save.stickers).reduce((sum, value) => sum + value, 0)}개  ·  본 이벤트 ${this.save.viewedNumberEvents.length}/4`,
      { ...style, fontSize: "14px" },
    );
    this.add.text(20, 88, "좋아하는 숫자 (눌러서 변경)", {
      ...style,
      fontSize: "14px",
    });
    for (let number = 1; number <= 20; number++) {
      const x = 30 + ((number - 1) % 10) * 46,
        y = 124 + Math.floor((number - 1) / 10) * 42;
      const text = this.add
        .text(x, y, String(number), {
          ...style,
          fontSize: "16px",
          backgroundColor: this.save.favoriteNumbers.includes(number)
            ? "#d94d91"
            : "#254f72",
          padding: { x: 8, y: 5 },
        })
        .setOrigin(0.5)
        .setInteractive();
      text.on("pointerdown", () => {
        const has = this.save.favoriteNumbers.includes(number);
        this.save = {
          ...this.save,
          favoriteNumbers: has
            ? this.save.favoriteNumbers.filter((value) => value !== number)
            : [...this.save.favoriteNumbers, number],
        };
        saveProgress(this.save);
        text.setBackgroundColor(has ? "#254f72" : "#d94d91");
      });
    }
    this.add
      .text(80, 225, "이벤트 다시 보기", {
        ...style,
        fontSize: "14px",
        backgroundColor: "#2c7a68",
        padding: { x: 8, y: 5 },
      })
      .setOrigin(0.5)
      .setInteractive()
      .on("pointerdown", () =>
        NumberEventPresenter.show(this, NUMBER_EVENTS[0], 300, 130),
      );
    this.add
      .text(240, 225, "진행 초기화 (길게)", {
        ...style,
        fontSize: "14px",
        backgroundColor: "#8a5a20",
        padding: { x: 8, y: 5 },
      })
      .setOrigin(0.5)
      .setInteractive()
      .on("pointerdown", (pointer: Phaser.Input.Pointer) =>
        this.time.delayedCall(1500, () => {
          if (pointer.isDown) {
            this.save = defaultSave();
            saveProgress(this.save);
            this.scene.restart();
          }
        }),
      );
    this.add
      .text(445, 238, "←", { ...style, fontSize: "24px" })
      .setOrigin(0.5)
      .setInteractive()
      .on("pointerdown", () => this.scene.start("Title"));
  }
}
