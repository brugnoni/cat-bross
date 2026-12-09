# 2-cat-runs-and-jumps

## Goal

Issue #2: the **Cat** runs and jumps in the **Street zone**, camera follows, moon and skyline parallax, art drawn in code.

## Status

Built and play-checked. Waiting for review and merge.

## Decisions

- All textures come from one asset factory; scenes use only its texture keys.
- The game scales to fit the window (FIT) instead of a fixed ×4 zoom, so it fills any screen; pixel art stays crisp.
- Variable jump: releasing Space while rising caps the upward speed, so a tap is a short hop.
- In dev mode the game is exposed as `window.game`, so play checks can step frames and read state when the browser tab runs in the background.
- The ground with a few steps is a placeholder; issue #4 replaces it with the real layout.

## Pending

Nothing for this ticket.

## How to verify

`npm run dev`, open the URL. Arrows or A/D to run, Space to jump (tap for a hop, hold for a full jump). Run right to the end of the level: the camera follows and the skyline scrolls slower than the ground.
