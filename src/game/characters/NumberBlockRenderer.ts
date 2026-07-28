import Phaser from "phaser";
import { layoutCells } from "./layouts/layoutTypes";
import type {
  CharacterState,
  NumberCharacterDefinition,
} from "./NumberCharacterDefinitions";

/** Draws every character from Phaser primitives; no copied or downloaded artwork is used. */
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
    const unit = normalized ? Math.min(18, 44 / rows) : 13;
    const container = scene.add.container();
    const xs = cells.map((cell) => cell.x);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const centerX = (minX + maxX) / 2;
    cells.forEach((cell, index) =>
      container.add(
        scene.add
          .rectangle(
            (cell.x - centerX) * unit,
            -cell.y * unit,
            unit - 1,
            unit - 1,
            definition.secondaryColors.length > 1
              ? definition.secondaryColors[
                  index % definition.secondaryColors.length
                ]
              : definition.primaryColor,
          )
          .setStrokeStyle(1, 0x59334f),
      ),
    );

    const bodyHalfWidth = ((maxX - minX + 1) * unit) / 2;
    const bottomY = 2;
    const limbColor = 0x303b57;
    container.add([
      scene.add
        .rectangle(-bodyHalfWidth - 4, -unit / 2, 8, 2, limbColor)
        .setAngle(-20),
      scene.add
        .rectangle(bodyHalfWidth + 4, -unit / 2, 8, 2, limbColor)
        .setAngle(20),
      scene.add.rectangle(-unit * 0.22, bottomY + 4, 2, 8, limbColor),
      scene.add.rectangle(unit * 0.22, bottomY + 4, 2, 8, limbColor),
      scene.add.ellipse(-unit * 0.22, bottomY + 9, 6, 3, 0x28324a),
      scene.add.ellipse(unit * 0.22, bottomY + 9, 6, 3, 0x28324a),
    ]);

    const top = cells.reduce((highest, cell) =>
      cell.y > highest.y ? cell : highest,
    );
    const faceX = (top.x - centerX) * unit;
    const faceY = -top.y * unit;
    const eyeOffset = definition.faceStyle === "clever" ? 3.5 : 4;
    const mouth =
      state === "thinking"
        ? "o"
        : state === "surprised"
          ? "O"
          : state === "happy" || state === "celebrate"
            ? "◡"
            : "⌣";
    container.add([
      scene.add.circle(faceX - eyeOffset, faceY - 2, 3.2, 0xffffff),
      scene.add.circle(faceX + eyeOffset, faceY - 2, 3.2, 0xffffff),
      scene.add.circle(faceX - eyeOffset, faceY - 2, 1.2, 0x17213b),
      scene.add.circle(faceX + eyeOffset, faceY - 2, 1.2, 0x17213b),
      scene.add
        .text(faceX, faceY - unit, String(definition.value), {
          fontFamily: "Arial, sans-serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#fff",
          stroke: "#17213b",
          strokeThickness: 3,
        })
        .setOrigin(0.5),
      scene.add
        .text(faceX, faceY + 2, mouth, {
          fontFamily: "Arial, sans-serif",
          fontSize: "8px",
          color: "#17213b",
        })
        .setOrigin(0.5),
    ]);
    return container.setData({ unitBlockCount: cells.length, state });
  }
}
