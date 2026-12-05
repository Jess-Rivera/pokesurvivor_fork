# #218 Build Plan: the run HUD corners layout

Sources: decision 2026-12-04-126-run-hud-corners-layout, decision 2026-12-05-218-run-hud-slice-start, and `218 - Slice Start.md`. That file holds the rules R1 to R12 and the end-goal test. Branch: `feature/218-run-hud-layout`.

## Module map

```mermaid
flowchart LR
  S["G.Settings<br/>dpsPanelPosition"] --> D["hud-dps-panel.js<br/>place and 75% scale"]
  R["hud-roster-panel.js<br/>six circles, top left"] -->|"layout()"| D
  M["hud-map-panel.js<br/>weather card bottom"] -->|constant| D
  P["portrait.js<br/>split rim"] --> R
  K["hud-kit-items.js<br/>Pocket"] --> B["hud-bags-panel.js<br/>two pockets, bottom right"]
```

## Build order

```mermaid
flowchart TD
  A["1 Board copy"] --> B["2 Smokes, red on today's HUD"]
  B --> C["3 portrait.round split rim"]
  C --> D["4 Roster circles"]
  D --> E["5 Bags panel"]
  E --> F["6 DPS panel position"]
  F --> H["7 Docs and changelog"]
  H --> I["npm run format, node tools/check.js, HUD smokes"]
```

## Current behavior

| Piece | Today | Source |
|---|---|---|
| Roster | One 278 x 64 box for each team member, in a stack 42 px above the bottom left. Each box has a name, chips and a held item. | `hud-roster-panel.js:RosterRow` |
| Swap shade | A shade over the whole box. Its right edge moves left in 50 steps. | `hud-roster-panel.js:readRoster` |
| Berry bag | A 2x2 grid above the roster. | `hud-roster-panel.js:BerryBag` |
| Team items | One 280 px box for each bought slot, bottom right, with a name, an icon and the live tracker. | `hud-run-items-panel.js:sync` |
| DPS panel | 320 px wide at x 16 and y 16, at full size. | `css/hud-overlay.css` `.hud-dps` |
| Canvas buffs | The chips start right of the held items. Only the canvas fallback calls it. | `hud-roster-panel.js:buffsLeft` |

## Part 1: Board copy (tools, direct edit)

- `tools/library/mockups.js:compactUnit` MUST draw the clock wipe so that the face comes back clockwise from 12 o'clock.
- `compactUnit` MUST draw the split rim for a sample with two types.
- `DPS_PLACES` MUST become `DPS_POSITIONS`.
- The `BelowRoster` entry MUST sit 16 px under the last circle of the sample team.
- The tab notes MUST cite decision 2026-12-05-218-run-hud-slice-start.

| Check | Answer |
|---|---|
| Reuses | `compactUnit`, `compactStack` and the `CORNERS` table. |
| New | Nothing. |
| Not built | No new tab. The old trial tabs stay as history. |
| Size | `mockups.js` stays near 422 lines. |

## Part 2: Smokes first

The end-goal test in `218 - Slice Start.md` names each smoke. Jess MUST run each new or rewritten smoke once before Part 3. Each one MUST fail on the HUD of today.

| Smoke | Change | Reason |
|---|---|---|
| `tools/smokes/lib/hud.js:readRoster` | Change | The six roster smokes read the circles through it. |
| `hud/dps/position-setting.js` | New | No smoke checks a DPS place today. |
| `hud/dps/panel-start.js` | Rewrite | It checks x 16 and y 16 today. |
| `hud/roster/rows-layout.js` | Rewrite | It checks the 278 x 64 boxes today. |
| `hud/roster/swap-cursor-cooldown.js` | Rewrite | It reads the box shade today. |
| `hud/roster/two-type-rim.js` | Rewrite | It reads the box rim today. |
| `hud/roster/benched-status-and-faint.js` | Rewrite | It reads the chips inside the box today. |
| `hud/roster/team-of-one.js` | Rewrite | It finds the berry bag in the bottom left today. |
| `hud/roster/berry-bag-and-run-items.js` | Rewrite | Today it checks a 280 px box for each item. |
| `pause-inventory/run-screen-berry-bag.js` | Rewrite | It reads `.hud-berry-bag` today. |
| `pause-detail/exhausted-arrow.js` | Change | It reads `.hud-roster .hud-roster-face` today. It MUST read the circles and still find the arrow on circle 1. |

## Part 3: portrait.round split rim (library)

- `portrait.js:RoundPortrait` MUST take an optional `rimRight` colour.
- With `rimRight`, the stroke MUST show `rim` on the left half and `rimRight` on the right half, with no gradient.
- `portrait.css` draws the split on the vertical centre line.
- `portrait.story.js` gets one sample with two types.

| Check | Answer |
|---|---|
| Reuses | The prop name `rimRight` from `RosterCard`, so the two pieces match. |
| New | One prop. No other primitive draws a split circle today. |
| Not built | No gradient (decision 2026-11-20-155-two-type-team-slot-rim-dithered-middle-band). |
| Where | The primitive owns the stroke. The gym leader circles and the catch faces pass no `rimRight`, so they do not change. |
| Size | `portrait.js` grows from 89 to about 95 lines. |

## Part 4: Roster circles

- These pieces MUST leave `hud-roster-panel.js`:
  - `RosterRow`
  - `BOX_CLIP`
  - `BerryBag`
  - `readBerries` (Part 5 moves it)
- A new `RosterCircle` draws one team member with `RoundPortrait` at 48 px, with a 4 px stroke. It shows these pieces:
  - the key label at the top left
  - a status chip over the foot of the circle
  - the clock shade as a child of the portrait
  - `CursorRing` on the active circle
  - the exhausted arrow at the lower left of the face, as today
- A fainted circle is dim and has no shade.
- A new `MiniHpBar` draws the 48 x 6 bar under the circle. The fill sits over a 2 px shade, in a 1 px ink outline.
- The circles stack in one column at 16 px in and 24 px down, 68 px apart.
- `readRow` MUST drop these fields and MUST add `hpFraction`:
  - `name`
  - `heldIcon`
  - `fill`
- A new `layout()` export gives these values to the DPS panel:
  - the left edge of the column
  - the top edge of the column
  - the bottom edge of the column
  - whether the column shows
- `buffsLeft` MUST return the left edge of the column.
- In `css/hud-overlay.css`, `.hud-roster` moves to the top left. These rules go:
  - the box rules
  - the chip row rules
  - the held item rules
  - the old shade rules

| Check | Answer |
|---|---|
| Reuses | `RoundPortrait` (its `exhausted` prop draws the arrow), `CursorRing`, `Chip`, `createChipReader`, `hpBand`, `typeColours`, `FAINTED_RIM`, `G.Input.keyLabel` and the 50-step shade in `readRoster`. |
| New | `RosterCircle`, `MiniHpBar` and `layout()`. `G.Lib.Bar` holds no 48 px HP bar: `bar.life` is the enemy bar and `bar.timer` drains. |
| Not built | No hover tooltip (answer 8 of decision 2026-12-05-218-run-hud-slice-start). |
| Where | `hud-roster-panel.js` owns the roster. `MiniHpBar` has one user, so it stays in this file. |
| Size | `hud-roster-panel.js` drops from 234 to about 190 lines. |
| Cleanups | The file header says "lower left". It MUST say "top left". |

## Part 5: Bags panel

- `hud-run-items-panel.js` MUST become `hud-bags-panel.js`, and `G.HudRunItemsPanel` MUST become `G.HudBagsPanel`.
- The rename changes these places:
  - the `<script>` line in `dev.html`
  - the `NEED` list in `js/main.js`
  - the `overlayDrawsRunItems` check in `js/ui/hud.js`
  - the file list in `hud-overlay.js`
  - a comment in `tools/library/hud-team-items-draft.js`
- `Pocket` is a new kit piece in `hud-kit-items.js`. It draws one `PixelPanel` in a pocket ramp, with one `Well` for each bought slot in one row.
- The panel puts the team items pocket 24 px in and 42 px up, and the berry pocket 12 px above it. Both align on the right.
- `readBerries` moves here from `hud-roster-panel.js`.
- The HUD no longer calls `G.Items.runHud`. The panel exports its `POCKETS` table (R12).

| Check | Answer |
|---|---|
| Reuses | `PixelPanel`, `Well`, `IconCanvas`, `G.Tokens.ramp`, `G.Items.runSlots`, `G.Grounds.berrySlots` and `readBerries`. |
| New | `Pocket`, with two users. The new file name, because the file now holds both bags. |
| Not built | No names and no tracker in the HUD (decision 2026-12-05-218-run-hud-slice-start). The pause menu rework shows the trackers (a new issue). |
| Where | `hud-kit-items.js` owns the item pieces. The panel owns their places. |
| Size | `hud-kit-items.js` grows from 315 to about 345 lines. The bags panel grows from 81 to about 95. |
| Cost | The rename costs one `dev.html` line, one `NEED` line and a rebuild. |

## Part 6: DPS panel position

- `js/core/settings.js` MUST add `dpsPanelPosition: 'NextToRoster'` to `DEF`, with a header line.
- `js/ui/settings-ui.js` MUST add a `choiceRow` for `dpsPanelPosition`, after `DPS Panel Opacity`, with the four positions.
- `hud-dps-panel.js` gets a frozen `POSITIONS` table with four entries. Each entry gives the rule for the top left of the panel.

| Position | Rule |
|---|---|
| `BelowRoster` | The left edge of the roster, 16 px under the last circle. |
| `NextToRoster` | 16 px right of the circles, level with the top circle. |
| `BelowWeatherNotice` | The right edge 24 px in, 16 px under the full weather card. |
| `CenteredRight` | The right edge 24 px in, at the top value from the board. |

- With no roster on the screen, `BelowRoster` and `NextToRoster` MUST use the roster corner.
- An unknown value MUST read as `NextToRoster`.
- `.hud-dps` MUST scale to 75% from its top left. The inline style sets its place.
- `hud-map-panel.js` MUST export the bottom of the full weather card as a named constant.

| Check | Answer |
|---|---|
| Reuses | `choiceRow`, `G.Settings.get` and the opacity read in `hud-dps-panel.js:sync`. |
| New | One option, the `POSITIONS` table and one export from the map panel. |
| Not built | No free drag place and no scale option. |
| Where | The DPS panel owns its place. The roster and map panels own their own sizes. |
| Size | `hud-dps-panel.js` grows from 185 to about 215 lines. |
| Cleanups | The `DPS Panel` hint in `settings-ui.js` and the `showDpsPanel` line in `settings.js` say "top left". They MUST drop it. |

## Part 7: Docs and changelog

- `docs/HUD-STYLE.md` "Roster, berry bag and run items" and "DPS-Upgrades panel" MUST describe the new layout (R10).
- `js/data/changelog.js` gets one player entry.
- A comment on #218 names the build commit, and the card moves to Needs Playtest.

## Rulings

| ID | Rule | Tag |
|---|---|---|
| R13 | The bags file is `hud-bags-panel.js`, with the module `G.HudBagsPanel`. | [Proposed] |
| R14 | `Pocket` lives in `hud-kit-items.js`, because two pockets use it. | [Proposed] |
| R15 | `MiniHpBar` lives in `hud-roster-panel.js`, because it has one user. | [Proposed] |
| R16 | An unknown `dpsPanelPosition` value reads as `NextToRoster`. | [Proposed] |
| R17 | The DPS panel reads `layout()` and the map constant in `sync`, so the load order in `dev.html` does not matter. | [Proposed] |
| R18 | `hud.js:drawTeam` and `hud.js:drawBerryBag` keep the old layout. #216 covers the canvas fallback. | [Proposed] |

## Decisions Needed

Jess settled both open items on 2026-12-05:

1. [Approved] A circle keeps the exhausted arrow at the lower left of its face, as the roster box has it today.
2. [Approved] The run HUD shows each team item as an icon only, as the board draws it. The pause menu rework shows the live trackers in the bag tooltips.
