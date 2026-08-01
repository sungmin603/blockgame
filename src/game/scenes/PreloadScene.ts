import Phaser from "phaser";
import { textStyle as txt } from "../ui/theme";
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super("Preload");
  }
  create() {
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xffffff).fillRect(0, 0, 18, 18);
    g.generateTexture("pixel", 18, 18);
    g.clear();
    g.fillStyle(0x26324a).fillRect(0, 0, 16, 16);
    g.fillStyle(0xffcf42).fillRect(2, 2, 12, 12);
    g.fillStyle(0xffef8a).fillRect(3, 3, 6, 2);
    g.fillStyle(0xc27a28).fillRect(11, 10, 2, 3);
    g.generateTexture("unit-block", 16, 16);
    g.clear();
    g.fillStyle(0x26324a).fillRect(0, 0, 30, 50);
    g.fillStyle(0x7455b8).fillRect(3, 3, 24, 47);
    g.fillStyle(0xa98ae0).fillRect(7, 8, 16, 8);
    g.fillStyle(0x2f2454).fillRect(7, 20, 16, 30);
    g.fillStyle(0xffe66d).fillRect(20, 34, 3, 3);
    g.generateTexture("goal-door", 30, 50);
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
