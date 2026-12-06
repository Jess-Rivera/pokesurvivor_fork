---
title: "#228 each shop opens with step 2 dimmed, and a TR Shop status that refuses shows one icon, a tooltip and a toast (Jess)"
date: 2026-12-06
issues: [228]
area: ui
canonical: "tools/library/run-shops-draft.js (run.hud.moveMart and run.hud.trMart, the opening and default states)"
---
# 2026-12-06: #228 shop steps and the learn status (Jess)

- [Approved] The Move Trainer MUST open with no Pokemon chosen. The four cards MUST be empty and dimmed until a pick. Reroll MUST also be refused until a pick. A pick on a card or on Reroll MUST show the toast "Pick a Pokemon first".
- [Approved] The TR Shop MUST open with no TR picked. The six team rows MUST be dimmed, and MUST show no status until a pick. A pick on a row MUST show the toast "Pick a TR first".
- [Approved] The status icons are `able`, `already-knows` and `unable` (`assets/icons/learn-status/`). `tools/make_learn_status_icons.py` makes them from the black masters in `assets/icons/toggle/`.

| Status | Icon | Words |
|---|---|---|
| Can learn it | `able` (green) | none |
| Knows it | `already-knows` (gray) | "Knows it" |
| Cannot learn it | `unable` (red) | "Unable to Learn" |
| Every slot is a bond | `unable` (red) | "All slots are Bonded already." |

- [Approved] If a Pokemon cannot learn the TR for a reason in the table, its row MUST dim. The row MUST show the words in the shared tooltip, and a pick MUST show the same words as a toast.
- [Approved] Each shop refusal MUST show a red toast (`G.UI.toast` tone `'bad'`). A tooltip has no refusal state.
- [Approved] A refusal toast MUST sit by the refused piece, as 2026-12-03-209-toasts-replicate-base-ui gives. But if the refused piece shows a tooltip, its toast MUST go to the stack. The TR Shop rows in the table are these pieces, because their tooltip sits above the row.
- This file replaces the toast words "Cannot learn it" and "Every slot is a bond" in 2026-12-05-228-shop-refusals-and-key-overlays. Jess also approved both shop states on one page, one above the other.
- Why: the line under each title gives two steps. Thus step 2 stays dimmed until the player completes step 1.

Canonical: tools/library/run-shops-draft.js (run.hud.moveMart and run.hud.trMart, the opening and default states).
