import Phaser from "phaser";
import "./styles/main.css";
import { gameConfig } from "./game/config";
const game = new Phaser.Game(gameConfig);
game.events.once(Phaser.Core.Events.READY, () => {
  const canvas = game.canvas;
  canvas.setAttribute("role", "application");
  canvas.setAttribute(
    "aria-label",
    "Block Buddy Adventure number learning game",
  );
  canvas.tabIndex = 0;
});
