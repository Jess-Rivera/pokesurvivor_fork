# #218 slice start: wrap-up

## Goal
The slice MUST apply decision 2026-12-04-126-run-hud-corners-layout to the run HUD. The bottom left MUST hold no HUD piece, so the #209 toasts own that corner.

## Settled answers

| # | Answer | Tag |
|---|---|---|
| 1 | The default DPS position is Next to Roster. A settings store with no position key loads it. | [Approved] |
| 2 | The swap shade is a clock wipe. The face comes back clockwise from 12 o'clock. | [Approved] |
| 3 | The checks run at 1920 x 1080 only. | [Approved] |
| 4 | Below Roster sits 16 px under the last circle. The panel moves down 68 px for each new team member. | [Approved] |
| 5 | A team of one shows no roster. Next to Roster and Below Roster then put the panel at x 16, y 24. | [Approved] |
| 6 | The circles close up after an empty slot, and each circle keeps its key. | [Approved] |
| 7 | A circle with two types keeps the split rim: the first type on the left half, the second type on the right half. | [Approved] |
| 8 | A circle has no hover tooltip, because mouse aim (#175) takes the cursor later. | [Approved] |
| 9 | The two pockets follow decision 2026-11-20-155, with the bought wells of each pocket in one row. | [Approved] |
| 10 | The run HUD shows each team item as an icon only. The pause menu rework shows the live trackers. | [Approved] |
| 11 | The settings label is "DPS Panel Position". | [Approved] |

## Rulings

| # | Rule | Tag |
|---|---|---|
| R1 | The settings key is `dpsPanelPosition`, with the default `NextToRoster`. The slice adds no migration code. | [Approved] |
| R2 | A `choiceRow` in `settings-ui.js` holds the four positions, after DPS Panel Opacity. | [Approved] |
| R3 | A new position applies at once, in a run too, as `dps/opacity-setting.js` shows for the opacity. | [Approved] |
| R4 | Each position and size comes from the `COMPACT` and `CORNERS` values in `tools/library/mockups.js`. | [Approved] |
| R5 | The clock wipe keeps the 50 steps of `hud-roster-panel.js:sync`. | [Approved] |
| R6 | `hud-roster-panel.js:buffsLeft` returns 16. Only the canvas fallback calls it. | [Approved] |
| R7 | The pause menu keeps the roster card. The circle is a new piece under the board name `run.hud.teamSlot`. | [Approved] |
| R8 | `hud.js:drawTeam` and `hud.js:drawBerryBag` stay as they are. #216 covers the fallback. | [Approved] |
| R9 | The board copy changes to the answers: the clockwise wipe, the split rim, Below Roster under the last circle, and `DPS_POSITIONS`. | [Approved] |
| R10 | At the slice close, the HUD-STYLE.md section "Roster, berry bag and run items" replaces decisions 155 and corners. | [Approved] |
| R11 | A `deferred` issue records that the co-op panel needs a new corner, because the roster now holds the top left. | [Approved] |
| R12 | `G.HudRosterPanel` and `G.HudDpsPanel` expose their layout constants. Each smoke reads them and pins no pixel value (decision 2026-12-02-213-the-retune-test). | [Approved] |

## Done when
1. A run at 1920 x 1080 MUST match the board tab "Trial: roster top left, DPS selectable".
2. The bottom left MUST hold no HUD piece.
3. Each of the four positions MUST work from the `DPS Panel Position` row in Settings.
4. A settings store with no position key MUST load Next to Roster.
5. Each circle MUST show its HP bar and its status chip. A benched circle MUST show the swap shade. The active circle MUST show the cursor ring.
6. `node tools/check.js` and the HUD smokes MUST pass.

## End-goal test (written before the build)

| Smoke | Change | Check |
|---|---|---|
| `hud/dps/position-setting.js` | New | Each position puts the panel where its rule says, from the exposed constants. A store with no key gives `NextToRoster`. |
| `hud/dps/position-setting.js` | New | A team of one puts the panel at the roster corner. Below Roster moves down one circle pitch for each new team member. |
| `hud/dps/panel-start.js` | Rewrite | The panel starts at Next to Roster, at the exposed scale. |
| `hud/roster/rows-layout.js` | Rewrite | The circles sit in one column at the exposed corner and pitch. Slot 3 empty gives keys 1 2 4 5, closed up. |
| `hud/roster/swap-cursor-cooldown.js` | Rewrite | After a swap to slot 2, the ring is on circle 2. The shaded arc on each benched circle gets smaller each step. |
| `hud/roster/two-type-rim.js` | Rewrite | The Bulbasaur circle has Grass on the left half of the rim and Poison on the right half. |
| `hud/roster/benched-status-and-faint.js` | Rewrite | A benched burn puts a BRN chip on the foot of the circle. A fainted circle is dim and has no shade. |
| `hud/roster/team-of-one.js` | Rewrite | A team of one shows no circle. The berry pocket is in the bottom right. |
| `hud/roster/berry-bag-and-run-items.js` | Rewrite | The team items pocket sits at the exposed corner. The berry pocket sits above it, at the exposed gap. |
| `hud/roster/berry-bag-and-run-items.js` | Rewrite | Each pocket shows one well for each bought slot, in one row, with no names. |
| `pause-inventory/run-screen-berry-bag.js` | Rewrite | The run screen berry pocket matches the new pocket. |
| `pause-detail/exhausted-arrow.js` | Change | The roster check reads the circles. |
| `tools/smokes/lib/hud.js` | Change | `readRoster` reads the circles in place of the rows. |

## Part 2: the bottom panel (Jess, 2026-12-05)

### Goal
The slice MUST also apply the approved #155 look of `run.hud.playerActive.area` to `js/ui/hud-player-panel.js`. The bottom panel MUST then match the Unified tab of that board page.

### Settled answers

| # | Answer | Tag |
|---|---|---|
| 12 | The enemy name bar takes the new HP part of `bar.life`, its Unified colours and its hit motion (decisions 2026-11-19-155-bar-life-keeps-the-b2-background-with-the-new-hp-part and 2026-11-19-155-bars-unified-and-the-hit-flash). | [Approved] |
| 13 | The active portrait splits its stroke for two types, with the second type on the right half. | [Approved] |
| 14 | Each chip band keeps a fixed place, with two lines always reserved. | [Approved] |
| 15 | The slice applies the five #155 decisions for the bottom panel as they stand. | [Approved] |
| 16 | The shared HP, track, Lv and badge colours fold to Unified on each screen that uses them. | [Approved] |
| 17 | The library name of the new bar is `bar.hpExp`. | [Approved] |

Answers 13 and 14 close the two `[Open]` items of decision 2026-11-19-155-player-active-area-aligns-to-the-slots.

### Rules

| ID | Rule | Tag |
|---|---|---|
| R20 | The player bar is a new `bar.js` export, from `tools/library/hud-exp-draft.js`. It shares the HP letters with `bar.life`. | [Approved] |
| R21 | Each chip in the panel is `StatusChip`. The chip styles take their colours from tokens at the Fold Map landings. | [Approved] |
| R22 | The ten `hud/player` smokes read the layout tables of the panel. The `PANEL` numbers in `tools/smokes/lib/hud.js` go. | [Approved] |
| R23 | The family badge square keeps #2b3454 as a named constant, because no Unified colour exists for it yet. | [Approved] |
| R24 | The order stays: board copy, then smokes, then code. The plan goes in `218 - Build Plan Part 2.md`. | [Approved] |

### Done when (added)
7. The bottom panel at 1920 x 1080 MUST match the Unified tab of `run.hud.playerActive.area`.
8. Each chip in the bottom panel MUST be `chip.status` in the Fold Map colours.
9. The enemy name bar MUST show the new HP part and the grey cut piece.

### End-goal test (added)

| Smoke | Change | Check |
|---|---|---|
| `hud/player/panel-layout.js` | Rewrite | The 88 px portrait, the bar on the slot edges, the 8 px stack, and Lv and Silver mirrored. |
| `hud/player/two-type-portrait.js` | New | A Bulbasaur on the field splits the portrait stroke, Grass left and Poison right. |
| `hud/player/exp-strip.js` | New | The EXP strip on the bar shows the EXP fraction of the active Pokemon. |
| `hud/player/move-slots.js` | Rewrite | The 32 px wells sit 6 px down, the badge sits in the well, and the three other slots are dim. |
| `hud/player/status-chips-and-prompt.js` | Rewrite | The PAR chip is `chip.status` in `color.statusParalysis`. The prompt sits at the centre of the slots. |
| `hud/player/bad-poison-chip.js` | Rewrite | The PSN chip takes `color.statusToxic`. |
| `hud/player/bad-band.js` | Rewrite | The chips are `chip.status`, at the fixed band place. |
| `hud/player/good-band.js` | Rewrite | The chips are `chip.status`, at the fixed band place. |
| `hud/player/net-stage-and-altar.js` | Rewrite | The chips are `chip.status`, at the fixed band place. |
| `hud/player/shake-off-bar.js` | Check | The timer drains on the new prompt. |
| `hud/player/level-rattle.js` | Check | The Lv number rattles at its new place. |
| `hud/player/level-up-cards-confetti.js` | Check | The Lv number rattles at its new place. |
| `hud/boss/hit-cuts-piece.js` | Rewrite | A cut piece flashes white, goes grey and falls with no hold. |
| `hud/boss/brock-name-bar.js` | Change | The bar reads the new HP part. |
| `hud/boss/heal-grows-fill.js` | Change | The bar reads the new HP part. |
