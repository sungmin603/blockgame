import Phaser from "phaser";
import {
  getNumberCharacterDefinition,
  type CharacterRole,
  type CharacterState,
} from "./NumberCharacterDefinitions";
import { NumberBlockRenderer } from "./NumberBlockRenderer";
export interface CreateNumberCharacterOptions {
  value: number;
  x: number;
  y: number;
  role: CharacterRole;
  state?: CharacterState;
}
export class NumberCharacterFactory {
  constructor(private readonly scene: Phaser.Scene) {}
  create(options: CreateNumberCharacterOptions): Phaser.GameObjects.Container {
    return NumberBlockRenderer.draw(
      this.scene,
      getNumberCharacterDefinition(options.value),
      options.state ?? "idle",
      options.role === "player",
    )
      .setPosition(options.x, options.y)
      .setData({
        value: options.value,
        role: options.role,
        state: options.state ?? "idle",
      });
  }
}
