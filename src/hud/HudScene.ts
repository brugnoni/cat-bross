import Phaser from "phaser";
import { Tex } from "../assets/textures";
import { VIEW_H, VIEW_W } from "../view";
import { MAX_HEARTS, type RunState } from "../run/run";
import { currentRun, RUN_KEY } from "../run/runRegistry";

const MARGIN = 4;
const GAP = 1; // between images inside a group
const GROUP_GAP = 4; // between hearts, lives and kibble
const BANNER_SCALE = 2;

// Overlay drawn on top of the zone scenes; it only reads the Run state.
export class HudScene extends Phaser.Scene {
  private layer!: Phaser.GameObjects.Container;
  private banner!: Phaser.GameObjects.Container;

  constructor() {
    super("hud");
  }

  create(): void {
    this.layer = this.add.container(MARGIN, MARGIN);
    this.banner = this.add.container(0, 0).setScale(BANNER_SCALE);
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

    // shortcut: a plain banner stands in for the level complete screen until ticket #7.
    this.banner.removeAll(true);
    if (run.status === "levelComplete") {
      const width = this.text(this.banner, "LEVEL COMPLETE", 0, 0) * BANNER_SCALE;
      this.banner.setPosition(Math.round((VIEW_W - width) / 2), Math.round(VIEW_H / 2 - 5 * BANNER_SCALE));
    }
  }

  // Writes text in the HUD pixel font into a container; returns its width.
  private text(into: Phaser.GameObjects.Container, text: string, x: number, y: number): number {
    const start = x;
    for (const c of text) x = this.place(Tex.glyph(c), x, y, into) + GAP;
    return x - GAP - start;
  }

  // Adds an image with its top-left at (x, y); returns the x just past it.
  private place(texture: string, x: number, y: number, into = this.layer): number {
    const img = this.add.image(x, y, texture).setOrigin(0);
    into.add(img);
    return x + img.width;
  }

  // Icon followed by "x<count>"; returns the x after it.
  private counter(icon: string, x: number, count: number): number {
    x = this.place(icon, x, 0) + GAP;
    return x + this.text(this.layer, `x${count}`, x, 1) + GAP;
  }
}
