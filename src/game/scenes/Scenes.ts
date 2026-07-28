import Phaser from "phaser";
import { QuantityMatchChallenge } from "../challenges/QuantityMatchChallenge";
import { SequenceChallenge } from "../challenges/SequenceChallenge";
import { MakeTenChallenge } from "../challenges/MakeTenChallenge";
import { FestivalChallenge } from "../challenges/FestivalChallenge";
import { Player } from "../entities/Player";
import { JumpAssist } from "../systems/JumpAssist";
import { LEVELS } from "../levels/levels";
import { NumberCharacterFactory } from "../characters/NumberCharacterFactory";
import { NumberBlockRenderer } from "../characters/NumberBlockRenderer";
import { getNumberCharacterDefinition } from "../characters/NumberCharacterDefinitions";
import { drawQuantityFrame } from "../ui/QuantityFrame";
import { TouchControls } from "../ui/TouchControls";
import { loadSave, saveProgress } from "../../storage/localStorageAdapter";
import { unlockAfter } from "../systems/ProgressManager";
import type { SaveData } from "../../storage/schema";
import { NUMBER_EVENTS } from "../events/NumberEvents";
import { NumberEventPresenter } from "../events/NumberEventPresenter";
const txt = {
  fontFamily: "Arial",
  fontStyle: "bold",
  color: "#ffffff",
  stroke: "#17335d",
  strokeThickness: 4,
};
const button = (
  s: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  go: () => void,
  enabled = true,
) =>
  s.add
    .text(x, y, label, {
      ...txt,
      fontSize: "18px",
      backgroundColor: enabled ? "#2c7a68" : "#657582",
      padding: { x: 14, y: 7 },
    })
    .setOrigin(0.5)
    .setAlpha(enabled ? 1 : 0.6)
    .setInteractive(enabled ? { useHandCursor: true } : undefined)
    .on("pointerdown", go);
export class BootScene extends Phaser.Scene {
  constructor() {
    super("Boot");
  }
  create() {
    this.registry.set("save", loadSave());
    this.scene.start("Preload");
  }
}
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super("Preload");
  }
  create() {
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xffffff).fillRect(0, 0, 18, 18);
    g.generateTexture("pixel", 18, 18);
    g.destroy();
    this.add
      .text(240, 130, "블록 친구들을 불러오는 중…", {
        ...txt,
        fontSize: "16px",
      })
      .setOrigin(0.5);
    this.time.delayedCall(250, () => this.scene.start("Title"));
  }
}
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
  }
}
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
    button(this, 240, 230, "🔢 숫자 갤러리", () => this.scene.start("Gallery"));
    button(this, 42, 25, "⌂", () => this.scene.start("Title"));
  }
}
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
        const c = f.create({ value: n, x, y: y + 18, role: "npc" });
        c.setScale(n > 10 ? 0.58 : 0.7);
        drawQuantityFrame(this, x - 23, y + 50, {
          value: n,
          frameType:
            n <= 5 ? "five-frame" : n <= 10 ? "ten-frame" : "double-ten-frame",
          filledStyle: "dot",
        }).setScale(0.34);
        card.setInteractive({ useHandCursor: true }).on("pointerdown", () => {
          heading.setText(`${n} 친구 · ${n}개 블록을 차례로 세어봐요!`);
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
type GameData = { stage: number };
export class GameScene extends Phaser.Scene {
  private stage = 1;
  private paused = false;
  private challengeComplete = false;
  private player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private playerEntity!: Player;
  private jumpAssist = new JumpAssist();
  private controls!: TouchControls;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private count = 0;
  private checkpoint = { x: 45, y: 180 };
  constructor() {
    super("Game");
  }
  init(d: GameData) {
    this.stage = d.stage ?? 1;
    this.count = 0;
    this.challengeComplete = false;
  }
  create() {
    const level = LEVELS[this.stage - 1];
    this.physics.world.setBounds(0, 0, level.worldWidth, 270);
    this.cameras.main.setBounds(0, 0, level.worldWidth, 270);
    this.add.rectangle(
      level.worldWidth / 2,
      245,
      level.worldWidth,
      50,
      0xa96d3c,
    );
    const platforms = this.physics.add.staticGroup();
    for (let x = 0; x < level.worldWidth; x += 110)
      platforms
        .create(x + 55, 220, "pixel")
        .setScale(6, 1)
        .refreshBody()
        .setTint(0x56b85f);
    this.playerEntity = new Player(this, level.startValue, 45, 180);
    this.player = this.playerEntity.body;
    this.player.setCollideWorldBounds(false);
    this.physics.add.collider(this.player, platforms);
    if (level.challenge.type === "quantity-match") {
      new QuantityMatchChallenge(this, this.player, {
        target: level.challenge.target,
        choices: level.challenge.choices,
        startX: 500,
        groundY: 205,
        onComplete: () => {
          this.challengeComplete = true;
        },
      });
    }
    if (level.challenge.type === "sequence") {
      new SequenceChallenge(this, this.player, {
        sequence: level.challenge.sequence,
        startX: 470,
        groundY: 205,
        onComplete: () => {
          this.challengeComplete = true;
        },
      });
    }
    if (level.challenge.type === "make-ten") {
      new MakeTenChallenge(this, this.player, {
        pairs: level.challenge.pairs,
        startX: 430,
        groundY: 205,
        onComplete: () => {
          this.challengeComplete = true;
        },
      });
    }
    if (level.challenge.type === "festival") {
      new FestivalChallenge(this, this.player, {
        values: [11, 12, 16, 18, 20],
        required: level.challenge.meet,
        startX: 390,
        groundY: 205,
        onComplete: () => {
          this.challengeComplete = true;
        },
      });
    }
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    level.collectibles.forEach((_, i) => {
      const b = this.physics.add
        .sprite(250 + i * 180, 175, "pixel")
        .setTint(0xffcf42);
      b.body.setAllowGravity(false);
      this.physics.add.overlap(this.player, b, () => {
        b.destroy();
        this.count++;
        this.playerEntity.transformTo(
          Math.min(20, level.startValue + this.count),
        );
        this.soundTone(330 + this.count * 80);
        const message =
          level.challenge.type === "five-and-more"
            ? `5와 ${this.count}개  →  ${level.startValue + this.count}`
            : `+ 1   ● ${this.count}`;
        const feedback = this.add
          .text(this.player.x, this.player.y - 50, message, {
            ...txt,
            fontSize: "18px",
          })
          .setDepth(5);
        this.time.delayedCall(1300, () => feedback.destroy());
      });
    });
    const goal = this.physics.add
      .staticSprite(level.worldWidth - 55, 175, "pixel")
      .setScale(2, 3)
      .refreshBody()
      .setTint(0x6e55ad);
    this.physics.add.overlap(this.player, goal, () => {
      if (
        level.challenge.type === "quantity-match" ||
        level.challenge.type === "sequence" ||
        level.challenge.type === "make-ten" ||
        level.challenge.type === "festival"
          ? this.challengeComplete
          : this.count >= level.collectibles.length
      )
        this.complete();
      else {
        const reminder = this.add.text(
          this.player.x,
          this.player.y - 48,
          "블록을 더 찾아보자!",
          {
            ...txt,
            fontSize: "15px",
          },
        );
        this.time.delayedCall(1000, () => reminder.destroy());
      }
    });
    this.add
      .text(10, 8, `${this.stage}. ${level.title}\n${level.learningGoal}`, {
        ...txt,
        fontSize: "14px",
      })
      .setScrollFactor(0);
    drawQuantityFrame(this, 380, 20, {
      value: Math.min(20, level.startValue + this.count),
      frameType: level.startValue <= 5 ? "five-frame" : "ten-frame",
      filledStyle: "dot",
    }).setScrollFactor(0);
    this.controls = new TouchControls(this);
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.input.keyboard!.on("keydown-ESC", () => {
      this.paused = !this.paused;
      if (this.paused) {
        this.physics.pause();
        this.add
          .text(240, 120, "잠깐 쉬어요\nESC로 계속하기", {
            ...txt,
            fontSize: "22px",
            align: "center",
            backgroundColor: "#102448dd",
            padding: { x: 24, y: 16 },
          })
          .setName("pause-panel")
          .setOrigin(0.5)
          .setScrollFactor(0)
          .setDepth(20);
      } else {
        this.physics.resume();
        this.children.getByName("pause-panel")?.destroy();
      }
    });
    this.time.delayedCall(5000, () => {
      const hint = this.add
        .text(240, 60, "👉 오른쪽으로 가 보자!", { ...txt, fontSize: "16px" })
        .setOrigin(0.5)
        .setScrollFactor(0);
      this.time.delayedCall(2000, () => hint.destroy());
    });
  }
  update() {
    if (this.paused) return;
    const keys = this.input.keyboard!.addKeys("A,D,W,SPACE") as Record<
      string,
      Phaser.Input.Keyboard.Key
    >;
    const left =
        this.cursors.left.isDown || keys.A.isDown || this.controls.left,
      right = this.cursors.right.isDown || keys.D.isDown || this.controls.right;
    if (left) this.player.setVelocityX(-105);
    else if (right) this.player.setVelocityX(105);
    const grounded = this.player.body.blocked.down;
    this.jumpAssist.updateGrounded(this.time.now, grounded);
    if (
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(keys.W) ||
      Phaser.Input.Keyboard.JustDown(keys.SPACE) ||
      this.controls.jump
    ) {
      this.jumpAssist.request(this.time.now);
      this.controls.jump = false;
    }
    if (this.jumpAssist.consume(this.time.now)) {
      this.player.setVelocityY(-230);
      this.soundTone(250);
    }
    this.playerEntity.update();
    if (this.player.y > 300) {
      this.player
        .setPosition(this.checkpoint.x, this.checkpoint.y)
        .setVelocity(0);
    }
  }
  private complete() {
    this.physics.pause();
    const save = unlockAfter(this.registry.get("save") as SaveData, this.stage);
    saveProgress(save);
    this.registry.set("save", save);
    this.scene.start("Result", { stage: this.stage });
  }
  private soundTone(freq: number) {
    const save = this.registry.get("save") as SaveData;
    if (!save.settings.soundEnabled) return;
    const ctx = new AudioContext(),
      o = ctx.createOscillator(),
      gain = ctx.createGain();
    o.frequency.value = freq;
    o.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    o.start();
    o.stop(ctx.currentTime + 0.15);
  }
}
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
