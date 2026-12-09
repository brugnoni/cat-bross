# 2-cat-runs-and-jumps

## Goal

Issue #2: the **Cat** runs and jumps in the **Street zone**, camera follows, moon and skyline parallax, art drawn in code.

## Status

Built, play-checked and reviewed; review fixes applied. Open: FIT scaling vs the ×4 zoom in spec #1 needs the user's call.

## Decisions

- The game scales to fit the window (FIT) instead of a fixed ×4 zoom, so it fills any screen; pixel art stays crisp.
- Variable jump: releasing Space while rising caps the upward speed, so a tap is a short hop.
- The ground with a few steps is a placeholder; issue #4 replaces it with the real layout.

## Pending

- User decision: keep FIT scaling, or switch to integer zoom (uniform pixels).

## How to verify

`npm run dev`, open the URL. Arrows or A/D to run, Space to jump (tap for a hop, hold for a full jump). Run right to the end of the level: the camera follows and the skyline scrolls slower than the ground.
