import Phaser from "phaser";
export type QuantityFrameConfig = {
  value: number;
  frameType: "five-frame" | "ten-frame" | "double-ten-frame";
  filledStyle: "dot" | "block" | "star";
};
export function drawQuantityFrame(
  s: Phaser.Scene,
  x: number,
  y: number,
  c: QuantityFrameConfig,
) {
  const cap =
      c.frameType === "five-frame" ? 5 : c.frameType === "ten-frame" ? 10 : 20,
    g = s.add.container(x, y);
  for (let i = 0; i < cap; i++) {
    const px = (i % 5) * 12,
      py = Math.floor(i / 5) * 12;
    g.add(
      s.add
        .rectangle(px, py, 10, 10, 0xffffff, 0.25)
        .setStrokeStyle(1, 0xffffff),
    );
    if (i < c.value) g.add(s.add.circle(px, py, 3, 0xffd84d));
  }
  return g;
}
