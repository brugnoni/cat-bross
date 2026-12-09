import Phaser from "phaser";
import { VIEW_H, VIEW_W } from "./assets/textures";
import { HudScene } from "./hud/HudScene";
import { StreetScene } from "./street/StreetScene";

const game = new Phaser.Game({
  type: Phaser.AUTO,
  width: VIEW_W,
  height: VIEW_H,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  pixelArt: true,
  backgroundColor: "#0b1030",
  physics: { default: "arcade" },
  scene: [StreetScene, HudScene],
});

// Dev-only handle so play checks can drive and inspect the game from the console.
if (import.meta.env.DEV) Object.assign(window, { game });
