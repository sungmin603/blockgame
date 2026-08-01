import Phaser from "phaser";
export class TouchControls {
  left = false;
  right = false;
  jump = false;
  constructor(s: Phaser.Scene) {
    if (!s.sys.game.device.input.touch) return;
    const button = (x: number, label: string, set: (v: boolean) => void) => {
      const t = s.add
        .text(x, 242, label, {
          fontSize: "25px",
          backgroundColor: "#102448aa",
          padding: { x: 15, y: 5 },
        })
        .setScrollFactor(0)
        .setInteractive();
      t.on("pointerdown", () => set(true));
      t.on("pointerup", () => set(false));
      t.on("pointerout", () => set(false));
    };
    button(18, "◀", (v) => (this.left = v));
    button(88, "▶", (v) => (this.right = v));
    button(399, "⬆", (v) => (this.jump = v));
  }
}
