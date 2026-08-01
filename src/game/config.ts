import Phaser from "phaser";
import {
  BootScene,
  PreloadScene,
  TitleScene,
  StageSelectScene,
  GalleryScene,
  GameScene,
  ResultScene,
} from "./scenes/Scenes";
import { SettingsScene } from "./scenes/SettingsScene";
import { ParentProgressScene } from "./scenes/ParentProgressScene";
export const WIDTH = 480,
  HEIGHT = 270;
export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "game",
  width: WIDTH,
  height: HEIGHT,
  pixelArt: true,
  antialias: false,
  roundPixels: true,
  backgroundColor: "#75cef0",
  physics: { default: "arcade", arcade: { gravity: { x: 0, y: 520 } } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 4 },
  scene: [
    BootScene,
    PreloadScene,
    TitleScene,
    SettingsScene,
    ParentProgressScene,
    StageSelectScene,
    GalleryScene,
    GameScene,
    ResultScene,
  ],
};
