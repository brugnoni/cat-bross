import Phaser from "phaser";
import { StreetScene } from "./street/StreetScene";

const game = new Phaser.Game({
  type: Phaser.AUTO,
  width: 320,
  height: 180,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  pixelArt: true,
  backgroundColor: "#0b1030",
  physics: { default: "arcade" },
  scene: [StreetScene],
});

// Dev-only handle so play checks can drive and inspect the game from the console.
if (import.meta.env.DEV) Object.assign(window, { game });
