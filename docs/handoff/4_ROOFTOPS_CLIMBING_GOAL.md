# 4-rooftops-climbing-goal

## Goal

Issue #4: the real **Street zone** layout with buildings and rooftops, climbing and wall jumps, and the **Goal**.

## Status

Built and play-checked. Waiting for review and merge.

## Decisions

- The layout is data in a Phaser-free module: a list of buildings (column, width, height) and drainpipe columns, turned into tile rows.
- Building walls, roofs and drainpipes are all climbable tiles; the ground is not.
- The level complete message is a HUD banner until ticket #7 adds the real screen.

## Pending

Move what stays true to `docs/ARCHITECTURE.md` before merge.

## How to verify

`npm test` for the goal rules. `npm run dev`: walk to a building, jump into its wall while holding toward it to grab it, hold Up to climb onto the roof, Space while climbing to wall-jump. Cross the rooftops to the lit window at the end: "LEVEL COMPLETE" appears and the Cat stops.
