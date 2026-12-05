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
| 10 | The pause inventory tooltip shows the live tracker of each team item, for example the Amulet Coin coins. | [Approved] |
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
6. The pause inventory tooltip MUST show the live tracker of each team item.
7. `node tools/check.js` and the HUD smokes MUST pass.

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
| `pause-inventory/run-item-tracker-tip.js` | New | The Amulet Coin tooltip shows the same coin count as `G.Items.runHud`. |
| `pause-inventory/run-screen-berry-bag.js` | Rewrite | The run screen berry pocket matches the new pocket. |
| `pause-detail/exhausted-arrow.js` | Change | The roster check reads the circles. |
| `tools/smokes/lib/hud.js` | Change | `readRoster` reads the circles in place of the rows. |
