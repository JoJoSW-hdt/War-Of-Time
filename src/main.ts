import Phaser from "phaser";\nimport "./style.css";
import { ArenaScene } from "./scenes/ArenaScene";

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO, parent: "app", backgroundColor: "#17233b",
  pixelArt: true, roundPixels: true,
  scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH, width: 960, height: 600 },
  physics: { default: "arcade", arcade: { debug: false } },
  scene: [ArenaScene]
};
new Phaser.Game(config);