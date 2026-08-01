import Phaser from "phaser";
export type NumberTransformation =
  | { type: "add-block"; from: number; amount: number; result: number }
  | { type: "combine"; values: number[]; result: number }
  | { type: "split"; source: number; results: number[] }
  | { type: "rearrange"; value: number };
export const validateTransformation = (
  transformation: NumberTransformation,
): boolean =>
  transformation.type === "add-block"
    ? transformation.from + transformation.amount === transformation.result
    : transformation.type === "combine"
      ? transformation.values.reduce((sum, value) => sum + value, 0) ===
        transformation.result
      : transformation.type === "split"
        ? transformation.results.reduce((sum, value) => sum + value, 0) ===
          transformation.source
        : transformation.value > 0;
/** Slow, countable unit-block motion used before the final procedural layout appears. */
export class NumberTransformationAnimator {
  static play(
    scene: Phaser.Scene,
    transformation: NumberTransformation,
    x: number,
    y: number,
    onComplete: () => void,
  ): void {
    if (!validateTransformation(transformation))
      throw new RangeError("Invalid number transformation");
    const count =
      transformation.type === "split"
        ? transformation.source
        : transformation.type === "combine"
          ? transformation.result
          : transformation.type === "add-block"
            ? transformation.result
            : transformation.value;
    for (let index = 0; index < count; index++) {
      const block = scene.add
        .rectangle(
          x + 60 + (index % 5) * 10,
          y - 45 + Math.floor(index / 5) * 10,
          9,
          9,
          0xffd34d,
        )
        .setStrokeStyle(1, 0x704f20)
        .setDepth(30);
      scene.tweens.add({
        targets: block,
        x: x + (index % 5) * 10 - 20,
        y: y - Math.floor(index / 5) * 10,
        delay: index * 70,
        duration: 650,
        ease: "Sine.InOut",
        onComplete: () => {
          scene.tweens.add({
            targets: block,
            alpha: 0,
            duration: 180,
            onComplete: () => block.destroy(),
          });
        },
      });
    }
    scene.time.delayedCall(650 + count * 70, onComplete);
  }
}
