import Phaser from "phaser";
import "./style.css";
import { ArenaScene } from "./scenes/ArenaScene";

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "app",
  backgroundColor: "#17233b",
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 960,
    height: 600
  },
  physics: {
    default: "arcade",
    arcade: { debug: false }
  },
  scene: [ArenaScene]
};

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error('Elemento raiz "#app" não encontrado.');
}

try {
  new Phaser.Game(config);
} catch (error) {
  console.error("Falha ao iniciar War of Time:", error);
  app.innerHTML = '<div class="startup-error"><h1>War of Time</h1><p>Não foi possível iniciar o jogo.</p><p>Abra o console do navegador para ver o erro.</p></div>';
}
