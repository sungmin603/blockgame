import Phaser from "phaser";
import { layoutCells } from "./layouts/layoutTypes";
import type {
  CharacterState,
  NumberCharacterDefinition,
} from "./NumberCharacterDefinitions";

interface Pose {
  armLift: number;
  stride: number;
  bounce: number;
  eyeY: number;
}

const POSES: Record<CharacterState, Pose> = {
  idle: { armLift: 0, stride: 0, bounce: 0, eyeY: 0 },
  walk: { armLift: 4, stride: 4, bounce: 1, eyeY: 0 },
  jump: { armLift: 8, stride: 2, bounce: -2, eyeY: -1 },
  happy: { armLift: 7, stride: 3, bounce: -1, eyeY: -1 },
  thinking: { armLift: 3, stride: 0, bounce: 0, eyeY: 0 },
  surprised: { armLift: 5, stride: 2, bounce: -1, eyeY: -1 },
  celebrate: { armLift: 9, stride: 4, bounce: -2, eyeY: -1 },
};

/** Original low-resolution block-friend renderer built only from Phaser primitives. */
export class NumberBlockRenderer {
  static draw(
    scene: Phaser.Scene,
    definition: NumberCharacterDefinition,
    state: CharacterState = "idle",
    normalized = false,
  ): Phaser.GameObjects.Container {
    const cells = layoutCells(definition.layout);
    const maxY = Math.max(...cells.map((cell) => cell.y));
    const rows = maxY + 1;
    const unit = normalized ? Math.min(18, 48 / rows) : 14;
    const pose = POSES[state];
    const container = scene.add.container(0, pose.bounce);
    const xs = cells.map((cell) => cell.x);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const centerX = (minX + maxX) / 2;

    cells.forEach((cell, index) => {
      const x = (cell.x - centerX) * unit;
      const y = -cell.y * unit;
      const color =
        definition.secondaryColors.length > 1
          ? definition.secondaryColors[
              index % definition.secondaryColors.length
            ]
          : definition.primaryColor;
      container.add([
        scene.add
          .rectangle(x, y, unit - 1, unit - 1, color)
          .setStrokeStyle(2, 0x26324a),
        scene.add.rectangle(
          x - unit * 0.28,
          y - unit * 0.3,
          unit * 0.32,
          2,
          0xffffff,
          0.42,
        ),
        scene.add.rectangle(
          x + unit * 0.29,
          y + unit * 0.3,
          2,
          unit * 0.3,
          0x17213b,
          0.22,
        ),
      ]);
    });

    const halfWidth = ((maxX - minX + 1) * unit) / 2;
    const limbColor = 0x26324a;
    const armY = -unit * 0.48;
    container.add([
      this.limb(
        scene,
        -halfWidth - 5,
        armY - pose.armLift * 0.35,
        10,
        3,
        -18 - pose.armLift * 4,
        limbColor,
      ),
      this.limb(
        scene,
        halfWidth + 5,
        armY - pose.armLift * 0.35,
        10,
        3,
        18 + pose.armLift * 4,
        limbColor,
      ),
      scene.add
        .circle(-halfWidth - 10, armY - pose.armLift * 0.82, 2.5, 0xffffff)
        .setStrokeStyle(1, limbColor),
      scene.add
        .circle(halfWidth + 10, armY - pose.armLift * 0.82, 2.5, 0xffffff)
        .setStrokeStyle(1, limbColor),
      this.limb(
        scene,
        -unit * 0.24 - pose.stride * 0.35,
        6,
        3,
        10,
        pose.stride * 3,
        limbColor,
      ),
      this.limb(
        scene,
        unit * 0.24 + pose.stride * 0.35,
        6,
        3,
        10,
        -pose.stride * 3,
        limbColor,
      ),
      scene.add.rectangle(-unit * 0.3 - pose.stride, 12, 8, 3, 0x17213b),
      scene.add.rectangle(unit * 0.3 + pose.stride, 12, 8, 3, 0x17213b),
    ]);

    const top = cells.reduce((highest, cell) =>
      cell.y > highest.y ? cell : highest,
    );
    const faceX = (top.x - centerX) * unit;
    const faceY = -top.y * unit;
    const eyeOffset = definition.faceStyle === "clever" ? 4 : 4.5;
    const eyeRadius = state === "surprised" ? 3.7 : 3.2;
    container.add([
      scene.add
        .circle(faceX - eyeOffset, faceY - 2 + pose.eyeY, eyeRadius, 0xffffff)
        .setStrokeStyle(1, 0x17213b),
      scene.add
        .circle(faceX + eyeOffset, faceY - 2 + pose.eyeY, eyeRadius, 0xffffff)
        .setStrokeStyle(1, 0x17213b),
      scene.add.rectangle(
        faceX - eyeOffset,
        faceY - 2 + pose.eyeY,
        2,
        3,
        0x17213b,
      ),
      scene.add.rectangle(
        faceX + eyeOffset,
        faceY - 2 + pose.eyeY,
        2,
        3,
        0x17213b,
      ),
      this.mouth(scene, faceX, faceY + 3, state),
      scene.add
        .text(faceX, faceY - unit - 2, String(definition.value), {
          fontFamily: "Arial, sans-serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#ffffff",
          stroke: "#17213b",
          strokeThickness: 4,
        })
        .setOrigin(0.5),
    ]);
    return container.setData({ unitBlockCount: cells.length, state });
  }

  private static limb(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    angle: number,
    color: number,
  ): Phaser.GameObjects.Rectangle {
    return scene.add.rectangle(x, y, width, height, color).setAngle(angle);
  }

  private static mouth(
    scene: Phaser.Scene,
    x: number,
    y: number,
    state: CharacterState,
  ): Phaser.GameObjects.GameObject {
    if (state === "surprised" || state === "thinking")
      return scene.add.rectangle(
        x,
        y,
        state === "surprised" ? 4 : 3,
        state === "surprised" ? 5 : 3,
        0x17213b,
      );
    const smile = scene.add.graphics();
    smile.fillStyle(0x17213b).fillRect(x - 4, y, 8, 2);
    if (state === "happy" || state === "celebrate")
      smile.fillRect(x - 2, y + 2, 4, 2);
    else smile.fillRect(x + 2, y - 1, 2, 1);
    return smile;
  }
}
