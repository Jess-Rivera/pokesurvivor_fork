---
title: "#228 a refused shop pick shows a toast, each pick target shows its key, and Reroll gets a key that the player can bind (Jess)"
date: 2026-12-05
issues: [228]
area: ui
canonical: "tools/library/run-shops-draft.js (run.hud.moveMart, run.hud.trMart, run.hud.forgetMove) for the looks, and js/core/input.js for the Reroll key."
---
# 2026-12-05: #228 shop refusals, key overlays and a Reroll key (Jess)

- [Approved] A refused pick in the Move Trainer or the TR Shop MUST follow 2026-11-17-unaffordable-buttons-take-the-cursor. The target dims and takes the cursor, and a pick shows a toast with the reason.
- [Approved] The toast words are "Knows it", "Cannot learn it", "Every slot is a bond", "Fainted", "2 buffs already" and "Unable to Afford".
- [Approved] At 0 rerolls, Reroll MUST take the cursor. A press MUST show the toast "No rerolls left".
- [Approved] The line under each title MUST NOT name a key. Each pick target MUST show its key as a corner overlay at the top left, as the run screen roster does. The targets are the team rows, the offer cards, the TR cards, the popup slots and Reroll. Leave MUST NOT show an overlay.
- [Approved] Reroll MUST have its own `G.Input` action. The Settings label is "Reroll", and the default key is R. The action MUST apply in the Move Trainer, the TR Shop and the level-up screen.
- This file replaces the "No key labels" rule in 2026-11-21-155-run-hud-forget-move-look.
- Why: a player can see each shortcut, and one key that the player can bind rerolls on each screen that has a reroll.

Canonical: tools/library/run-shops-draft.js (run.hud.moveMart, run.hud.trMart, run.hud.forgetMove) for the looks, and js/core/input.js for the Reroll key.
