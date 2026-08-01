import Phaser from "phaser";
export const textStyle = {
  fontFamily: "Arial, sans-serif",
  fontStyle: "bold",
  color: "#ffffff",
  stroke: "#17335d",
  strokeThickness: 4,
} as const;
export const sceneButton = (
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  action: () => void,
  enabled = true,
): Phaser.GameObjects.Text =>
  scene.add
    .text(x, y, label, {
      ...textStyle,
      fontSize: "18px",
      backgroundColor: enabled ? "#2c7a68" : "#657582",
      padding: { x: 14, y: 7 },
    })
    .setOrigin(0.5)
    .setAlpha(enabled ? 1 : 0.6)
    .setInteractive(enabled ? { useHandCursor: true } : undefined)
    .on("pointerdown", action);
