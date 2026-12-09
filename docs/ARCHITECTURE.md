# Architecture

Principles that hold for a script, a service or a large system. Record the project's actual shape under "This project".

## Principles

- **Deep modules:** a small interface hiding a lot of behavior. A module that only forwards calls should be removed.
- **One owner per rule.** Each business rule and piece of data has a single source of truth that others call.
- **Dependencies point one way**, from the edges (UI, transport, storage) toward the core. No cycles.
- **A boundary needs a reason:** a second implementation, a test that cannot run otherwise, or a part that changes at a different pace.
- **Public interfaces are contracts.** Version stored data and external APIs, and keep a migration path.

## Growing

Start with the fewest modules that work. Split when one part has two unrelated reasons to change or keeps causing merge conflicts. Add processes, services or repositories only when one deployable unit demonstrably cannot do the job.

## Decisions

Write an ADR (`docs/adr/`) only when a decision is hard to reverse, surprising without context, and the result of a real trade-off.

## This project

- **Asset factory** draws every texture in code; scenes refer to art only by its texture keys, so drawn sprite sheets can replace it without touching scenes.
- **Scenes** (Phaser) turn input and collisions into behavior on screen and hold no game rule that a test needs; pure rules go in plain modules with no Phaser import (ADR 0001).
- The game renders at 320×180 and scales to fit the window (FIT), chosen by the author over a fixed ×4 zoom: it fills any screen, at the cost of slightly uneven pixel sizes.
- The one **Run** state lives in the game registry; scenes change it only by dispatching **Run** events, and the **HUD** redraws when it changes.
- The **HUD** text uses a 3x5 pixel font from the asset factory, not Phaser text, so it stays crisp.
- Shared sizes (tile, view) live in a Phaser-free module; the **Street zone** layout and its tile rules (which tiles are climbable) are Phaser-free data the scene turns into a tilemap.
- `registry.set` fires a change even for the same value, so dispatching a **Run** event that changes nothing does not touch the registry.
- The **Cat**'s movement runs in the physics `WORLD_STEP` handler, once per fixed 60 Hz step, not in `update()`, so it does not depend on the monitor's refresh rate. Arcade resets `blocked.*` once per frame, not per step, so on a frame with several steps the flags carry contacts from earlier steps; a body moving up is therefore never treated as on the ground.
- In dev builds the game is exposed as `window.game`, so play checks can step frames and read state from the console.
