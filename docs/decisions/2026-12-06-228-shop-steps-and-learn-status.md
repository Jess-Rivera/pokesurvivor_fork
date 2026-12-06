---
title: "#228 each run shop has two steps, the TR Shop shows a learn status on each Pokemon, and each shop refusal is a red toast in the stack (Jess)"
date: 2026-12-06
issues: [228]
area: ui
canonical: "tools/library/run-shops-draft.js (run.hud.moveMart and run.hud.trMart: the opening, default and refusal states)"
---
# 2026-12-06: #228 shop steps, the learn status and the shop refusals (Jess)

Move Trainer:

- [Approved] The shop MUST open with no Pokemon chosen. The four cards MUST be empty and dimmed. A pick on a card MUST show "Pick a Pokemon first".
- [Approved] A click or Enter (Space) on a Pokemon MUST choose it. The cards MUST show its offers, and MUST change when the choice changes. The other Pokemon MUST NOT dim. The chosen Pokemon keeps the current `selected` look.
- [Approved] An offer that costs more than the Silver MUST dim. A pick on it MUST show "Not enough Silver.".
- [Approved] If no Pokemon is chosen, Reroll MUST reroll the offers of each Pokemon for one reroll. Reroll MUST work in each step. At 0 rerolls, a press MUST show "No rerolls left".

TR Shop:

- [Approved] The shop MUST open with no TR picked. The six rows MUST be dimmed. A pick on a row MUST show "Pick a TR first".
- [Approved] Each row MUST show its status icon in each step. Before a pick, the icon gives the status for the TR under the cursor or the mouse.
- [Approved] A click or Enter (Space) on a TR MUST pick it. The other TRs MUST dim. A row MUST stay dimmed only if its Pokemon cannot learn the TR.

| Status | Icon | Tooltip and toast words |
|---|---|---|
| Can learn it | `able` (green) | "{Pokemon} is able to learn {TR}" |
| Knows it | `already-knows` (gray) | "{Pokemon} already knows {TR}" |
| Not in its learnset | `unable` (red) | "{Pokemon} is unable to learn {TR}" |
| Each slot is a bond | `unable` (red) | "{Pokemon} already has all slots Bonded." |
| Fainted | `unable` (red) | "{Pokemon} has fainted and is unable to learn." |
| 2 buffs, both in bonds | `unable` (red) | "{Pokemon} already knows two buffs in Bonded slots." |
| Price above the Silver | `unable` (red) | "Not enough Silver." |

- [Approved] Each row MUST show its words in the shared tooltip. If the Pokemon cannot learn the TR, a pick MUST show the same words as a toast. `tools/make_learn_status_icons.py` makes the icons in `assets/icons/learn-status/`.

Both shops:

- [Approved] Each shop refusal MUST show a red toast (`G.UI.toast` tone `'bad'`) in the toast stack. The toasts and tooltips use the default times of the Base UI decisions.
- This file replaces the toast words of 2026-12-05-228-shop-refusals-and-key-overlays and its anchored shop toasts.
- Why: a TR Shop row shows a tooltip above the row. Thus an anchored toast cannot go there, and the stack gives each shop refusal one place.

Canonical: tools/library/run-shops-draft.js (run.hud.moveMart and run.hud.trMart: the opening, default and refusal states).
