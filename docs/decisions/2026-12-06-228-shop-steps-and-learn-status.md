---
title: "#228 each run shop has two steps, the TR Shop shows a learn status on each Pokemon, and each shop refusal is a red anchored toast (Jess)"
date: 2026-12-06
issues: [228]
area: ui
canonical: "tools/library/run-shops-draft.js (run.hud.moveMart and run.hud.trMart: the opening, default and refusal states)"
---
# 2026-12-06: #228 shop steps, the learn status and the shop refusals (Jess)

Move Trainer:

- [Approved] The shop MUST open with no Pokemon chosen. The four cards MUST be empty and dimmed. A pick on a card MUST show "Pick a Pokemon first".
- [Approved] A click or Enter (Space) on a Pokemon MUST choose it. The cards MUST show its offers, and MUST change when the choice changes. The other Pokemon MUST NOT dim. The chosen Pokemon keeps the current `selected` look.
- [Approved] The cards MUST show the price of the chosen Pokemon. If the price is more than the Silver, the cards MUST dim, and a pick MUST show "Not enough Silver.".
- [Approved] If no Pokemon is chosen, Reroll MUST reroll the offers of each Pokemon for one reroll. Reroll MUST work in each step. At 0 rerolls, a press MUST show "No rerolls left".

TR Shop:

- [Approved] The shop MUST open with no TR picked. The six rows MUST be dimmed. A pick on a row MUST show "Pick a TR first".
- [Approved] Each row MUST show its status icon in each step. Before a pick, the icon gives the status for the TR under the cursor or the mouse.
- [Approved] Before a pick, the TR cards MUST show no price.
- [Approved] A click or Enter (Space) on a TR MUST pick it. The other TRs MUST dim, and the `selected` look MUST move to the Pokemon rows. A row MUST stay dimmed only if its Pokemon cannot learn the TR.
- [Approved] In step 2, the TR cards MUST show the price for the Pokemon under the selection or the mouse. A click or Enter (Space) on a Pokemon that can learn the TR MUST give it the TR and spend the Silver.

| Status | Icon | Toast words |
|---|---|---|
| Can learn it | `able` (green) | none |
| Knows it | `already-knows` (gray) | "{Pokemon} already knows {TR}" |
| Not in its learnset | `unable` (red) | "{Pokemon} is unable to learn {TR}" |
| Each slot is a bond | `unable` (red) | "{Pokemon} already has all slots Bonded." |
| Fainted | `unable` (red) | "{Pokemon} has fainted and is unable to learn." |
| 2 buffs, both in bonds | `unable` (red) | "{Pokemon} already knows two buffs in Bonded slots." |
| Price above the Silver | `unable` (red) | "Not enough Silver." |

- [Approved] The shops MUST NOT show a tooltip. The icon and the dim look tell the player if a Pokemon can learn the TR. If the Pokemon cannot learn the TR, a pick MUST show its words as a toast. `tools/make_learn_status_icons.py` makes the icons in `assets/icons/learn-status/`.

Both shops:

- [Approved] Each shop refusal MUST show a red toast (`G.UI.toast` tone `'bad'`) by the refused piece, as 2026-12-03-209-toasts-replicate-base-ui gives. The toast uses the default time of the Base UI decisions (1500 ms for an anchored toast).
- This file replaces the toast words of 2026-12-05-228-shop-refusals-and-key-overlays.
- Why: for a quick choice, the player only needs to know if a Pokemon can learn the TR. If the player tries a refused pick, the toast gives the reason.

Canonical: tools/library/run-shops-draft.js (run.hud.moveMart and run.hud.trMart: the opening, default and refusal states).
