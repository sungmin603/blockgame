import Phaser from "phaser";
import { loadSave } from "../../storage/localStorageAdapter";
export class BootScene extends Phaser.Scene {
  constructor() {
    super("Boot");
  }
  create() {
    this.registry.set("save", loadSave());
    this.registry.set(
      "reducedMotion",
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    this.scene.start("Preload");
  }
}
