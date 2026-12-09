import Phaser from "phaser";
import { GLYPH_W, Tex } from "../assets/textures";
import { MAX_HEARTS, type RunState } from "../run/run";
import { currentRun, RUN_KEY } from "../run/runRegistry";

const MARGIN = 4;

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
    for (let i = 0; i < MAX_HEARTS; i++, x += 7) this.layer.add(this.add.image(x, 0, i < run.hearts ? Tex.heart : Tex.heartEmpty).setOrigin(0));
    x += 4;
    x = this.icon(Tex.lifeIcon, x, run.lives);
    x += 4;
    this.icon(Tex.kibble, x, run.kibble);
  }

  // Icon followed by "x<count>"; returns the x after it.
  private icon(texture: string, x: number, count: number): number {
    const img = this.add.image(x, 0, texture).setOrigin(0);
    this.layer.add(img);
    x += img.width + 1;
    for (const c of `x${count}`) {
      this.layer.add(this.add.image(x, 1, Tex.glyph(c)).setOrigin(0));
      x += GLYPH_W + 1;
    }
    return x;
  }
}
