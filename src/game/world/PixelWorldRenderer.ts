import Phaser from "phaser";

const STAGE_SKIES = [
  0x78d7f2, 0x86dcf0, 0x76d1ed, 0x94d9ef, 0x75cceb, 0x725fc2,
];

/** Draws a compact, original pixel world entirely from Phaser primitives. */
export class PixelWorldRenderer {
  static draw(scene: Phaser.Scene, worldWidth: number, stage: number): void {
    const sky = STAGE_SKIES[(stage - 1) % STAGE_SKIES.length];
    scene.cameras.main.setBackgroundColor(sky);

    const far = scene.add.graphics().setDepth(-20).setScrollFactor(0.12, 1);
    far.fillStyle(0xffffff, 0.2).fillRect(0, 92, worldWidth, 3);
    for (let x = 35; x < worldWidth + 180; x += 190) {
      this.cloud(far, x, 35 + ((x / 190) % 3) * 13);
    }

    const hills = scene.add.graphics().setDepth(-15).setScrollFactor(0.35, 1);
    for (let x = -30; x < worldWidth + 160; x += 150) {
      const height = 42 + ((x / 150 + stage) % 3) * 9;
      hills.fillStyle(stage === 6 ? 0x6557a8 : 0x73b989, 1);
      hills.fillTriangle(x, 220, x + 75, 220 - height, x + 150, 220);
      hills.fillStyle(stage === 6 ? 0x8e7bc9 : 0x9bd19c, 1);
      hills.fillTriangle(
        x + 55,
        220,
        x + 105,
        220 - height * 0.72,
        x + 155,
        220,
      );
    }

    const details = scene.add.graphics().setDepth(-5);
    for (let x = 90; x < worldWidth; x += 230) {
      details.fillStyle(0x2f8f55).fillRect(x, 199, 30, 21);
      details.fillStyle(0x49ad62).fillRect(x + 4, 194, 22, 8);
      details.fillStyle(0x8bd46c).fillRect(x + 10, 190, 9, 5);
    }

    const soil = scene.add.graphics().setDepth(-4);
    soil.fillStyle(0xb8733f).fillRect(0, 221, worldWidth, 49);
    soil.fillStyle(0x8a4e32).fillRect(0, 232, worldWidth, 4);
    for (let x = 8; x < worldWidth; x += 32) {
      soil.fillStyle(0xd39155).fillRect(x, 244 + ((x / 32) % 2) * 9, 8, 4);
      soil.fillStyle(0x70402d).fillRect(x + 14, 258 - ((x / 32) % 2) * 8, 5, 3);
    }
  }

  private static cloud(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
  ): void {
    graphics.fillStyle(0xffffff, 0.9);
    graphics.fillRect(x, y, 39, 10);
    graphics.fillRect(x + 8, y - 7, 20, 8);
    graphics.fillStyle(0xdff6ff, 0.9).fillRect(x + 5, y + 10, 29, 3);
  }
}
