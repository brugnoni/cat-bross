import type Phaser from "phaser";
import { applyEvent, newRun, type RunEvent, type RunState } from "./run";

// The one Run state lives in the game registry so every scene (street, sewer, HUD) shares it.
export const RUN_KEY = "run";

export function startRun(scene: Phaser.Scene): void {
  scene.registry.set(RUN_KEY, newRun());
}

export function currentRun(scene: Phaser.Scene): RunState {
  const run = scene.registry.get(RUN_KEY) as RunState | undefined;
  if (!run) throw new Error("no Run started: call startRun first");
  return run;
}

export function dispatch(scene: Phaser.Scene, event: RunEvent): void {
  const before = currentRun(scene);
  const after = applyEvent(before, event);
  // registry.set fires changedata even for the same value; skip it so listeners only hear real changes.
  if (after !== before) scene.registry.set(RUN_KEY, after);
}
