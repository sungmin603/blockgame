import Phaser from "phaser";
import { QuantityMatchChallenge } from "../challenges/QuantityMatchChallenge";
import { SequenceChallenge } from "../challenges/SequenceChallenge";
import { MakeTenChallenge } from "../challenges/MakeTenChallenge";
import { FestivalChallenge } from "../challenges/FestivalChallenge";
import { Player } from "../entities/Player";
import { JumpAssist } from "../systems/JumpAssist";
import { LEVELS } from "../levels/levels";
import { drawQuantityFrame } from "../ui/QuantityFrame";
import { TouchControls } from "../ui/TouchControls";
import { saveProgress } from "../../storage/localStorageAdapter";
import { unlockAfter } from "../systems/ProgressManager";
import type { SaveData } from "../../storage/schema";
import { audioManager, type SoundEffect } from "../systems/AudioManager";
import { textStyle as txt } from "../ui/theme";
import type { GameSceneData as GameData } from "./types";
import { getAssistPolicy } from "../systems/AssistPolicy";
import { PixelWorldRenderer } from "../world/PixelWorldRenderer";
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
    PixelWorldRenderer.draw(this, level.worldWidth, this.stage);
    const platforms = this.physics.add.staticGroup();
    for (let x = 0; x < level.worldWidth; x += 110)
      platforms
        .create(x + 55, 220, "pixel")
        .setScale(6, 1)
        .refreshBody()
        .setTint(0x4eb75f)
        .setDepth(-2);
    this.playerEntity = new Player(this, level.startValue, 45, 180);
    this.player = this.playerEntity.body;
    this.player.setCollideWorldBounds(false);
    this.physics.add.collider(this.player, platforms);
    if (level.challenge.type === "quantity-match") {
      const save = this.registry.get("save") as SaveData;
      new QuantityMatchChallenge(this, this.player, {
        target: level.challenge.target,
        choices: level.challenge.choices,
        startX: 500,
        groundY: 205,
        assistLevel: save.settings.assistLevel,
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
        .sprite(250 + i * 180, 175, "unit-block")
        .setDepth(4);
      b.body.setAllowGravity(false);
      this.physics.add.overlap(this.player, b, () => {
        b.destroy();
        this.count++;
        this.playerEntity.transformTo(
          Math.min(20, level.startValue + this.count),
        );
        this.playSound("collect");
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
      .staticSprite(level.worldWidth - 55, 187, "goal-door")
      .refreshBody()
      .setDepth(2);
    this.add
      .text(level.worldWidth - 55, 151, String(this.stage === 1 ? 3 : "GO"), {
        ...txt,
        fontSize: "13px",
      })
      .setOrigin(0.5)
      .setDepth(3);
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
    const assist = getAssistPolicy(
      (this.registry.get("save") as SaveData).settings.assistLevel,
    );
    this.time.delayedCall(assist.hintDelayMs, () => {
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
      this.playSound("jump");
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
  private playSound(effect: SoundEffect) {
    const save = this.registry.get("save") as SaveData;
    audioManager.play(effect, save.settings.soundEnabled);
  }
}
