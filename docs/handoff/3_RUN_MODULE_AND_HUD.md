# 3-run-module-and-hud

## Goal

Issue #3: the **Run** module (pure rules, tested), **Kibble** pickups in the **Street zone**, and the **HUD**.

## Status

Built and play-checked. Waiting for review and merge.

## Decisions

- The one **Run** state lives in the Phaser game registry; scenes change it only by dispatching **Run** events and the **HUD** redraws on registry change.
- The **HUD** uses a 3x5 pixel font drawn by the asset factory, not Phaser text, so it stays crisp.

## Pending

Nothing for this ticket.

## How to verify

`npm test` for the Run rules. `npm run dev`: walk right and jump over steps; Kibble disappears on touch and the HUD count rises; the HUD shows 3 Hearts and 7 Lives.
