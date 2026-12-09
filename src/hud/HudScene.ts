import Phaser from "phaser";
import { Tex } from "../assets/textures";
import { MAX_HEARTS, type RunState } from "../run/run";
import { currentRun, RUN_KEY } from "../run/runRegistry";

const MARGIN = 4;
const GAP = 1; // between images inside a group
const GROUP_GAP = 4; // between hearts, lives and kibble

// Overlay drawn on top of the zone scenes; it only reads the Run state.
export class HudScene extends Phaser.Scene {
  private layer!: Phaser.GameObjects.Container;

  constructor() {
    super("hud");
  }

  create(): void {
    this.layer = this.add.container(MARGIN, MARGIN);
    this.draw(currentRun(this));
    const onChange = (_parent: unknown, value: RunState) => this.draw(value);
    this.registry.events.on(`changedata-${RUN_KEY}`, onChange);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.registry.events.off(`changedata-${RUN_KEY}`, onChange));
  }

  private draw(run: RunState): void {
    this.layer.removeAll(true);
    let x = 0;
    for (let i = 0; i < MAX_HEARTS; i++) x = this.place(i < run.hearts ? Tex.heart : Tex.heartEmpty, x, 0) + GAP;
    x = this.counter(Tex.lifeIcon, x + GROUP_GAP, run.lives);
    this.counter(Tex.kibble, x + GROUP_GAP, run.kibble);
  }

  // Adds an image with its top-left at (x, y); returns the x just past it.
  private place(texture: string, x: number, y: number): number {
    const img = this.add.image(x, y, texture).setOrigin(0);
    this.layer.add(img);
    return x + img.width;
  }

  // Icon followed by "x<count>"; returns the x after it.
  private counter(icon: string, x: number, count: number): number {
    x = this.place(icon, x, 0) + GAP;
    for (const c of `x${count}`) x = this.place(Tex.glyph(c), x, 1) + GAP;
    return x;
  }
}
