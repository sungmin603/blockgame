import Phaser from "phaser";
import { saveProgress } from "../../storage/localStorageAdapter";
import type {
  AssistLevel,
  LearningRange,
  SaveData,
} from "../../storage/schema";

const LABELS: Record<LearningRange, string> = {
  "one-to-five": "1–5",
  "one-to-ten": "1–10",
  "one-to-twenty": "1–20",
};

const ASSIST_LABELS: Record<AssistLevel, string> = {
  full: "충분히 도와주기",
  guided: "필요할 때 도와주기",
  light: "조금만 도와주기",
};

/** Parent-facing settings for sound, assistance, and maximum number exposure. */
export class SettingsScene extends Phaser.Scene {
  private save!: SaveData;

  constructor() {
    super("Settings");
  }

  create(): void {
    this.save = this.registry.get("save") as SaveData;
    this.add
      .text(240, 20, "보호자 설정", {
        fontFamily: "Arial",
        fontSize: "25px",
        fontStyle: "bold",
        color: "#ffffff",
      })
      .setOrigin(0.5);
    this.renderOptions();
  }

  private renderOptions(): void {
    this.children.getByName("options")?.destroy(true);
    const panel = this.add.container(240, 132).setName("options");
    panel.add(this.add.rectangle(0, 0, 420, 190, 0x102448, 0.92));
    panel.add(this.label(-180, -75, "소리"));
    panel.add(
      this.choice(
        85,
        -75,
        this.save.settings.soundEnabled ? "켜짐" : "꺼짐",
        () => {
          this.save.settings.soundEnabled = !this.save.settings.soundEnabled;
          this.persist();
        },
      ),
    );
    panel.add(this.label(-180, -25, "도움 정도"));
    const assists: AssistLevel[] = ["full", "guided", "light"];
    panel.add(
      this.choice(
        85,
        -25,
        ASSIST_LABELS[this.save.settings.assistLevel],
        () => {
          const index = assists.indexOf(this.save.settings.assistLevel);
          this.save.settings.assistLevel =
            assists[(index + 1) % assists.length];
          this.save.settings.assistMode =
            this.save.settings.assistLevel !== "light";
          this.persist();
        },
      ),
    );
    panel.add(this.label(-180, 25, "보이는 숫자"));
    const ranges: LearningRange[] = [
      "one-to-five",
      "one-to-ten",
      "one-to-twenty",
    ];
    panel.add(
      this.choice(85, 25, LABELS[this.save.settings.learningRange], () => {
        const index = ranges.indexOf(this.save.settings.learningRange);
        this.save.settings.learningRange = ranges[(index + 1) % ranges.length];
        this.persist();
      }),
    );
    panel.add(this.choice(0, 72, "완료", () => this.scene.start("Title")));
  }

  private persist(): void {
    saveProgress(this.save);
    this.registry.set("save", this.save);
    this.renderOptions();
  }

  private label(x: number, y: number, text: string): Phaser.GameObjects.Text {
    return this.add.text(x, y, text, {
      fontFamily: "Arial",
      fontSize: "17px",
      color: "#ffffff",
    });
  }

  private choice(
    x: number,
    y: number,
    text: string,
    action: () => void,
  ): Phaser.GameObjects.Text {
    return this.add
      .text(x, y, text, {
        fontFamily: "Arial",
        fontSize: "16px",
        color: "#ffffff",
        backgroundColor: "#2c7a68",
        padding: { x: 12, y: 6 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", action);
  }
}
