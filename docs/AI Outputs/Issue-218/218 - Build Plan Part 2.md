# #218 Build Plan Part 2: the bottom panel and the enemy bar

Sources: decision 2026-12-05-218-bottom-panel-joins-the-slice, the five #155 decisions it names, and `218 - Slice Start.md` "Part 2". Board: `run.hud.playerActive.area`, Unified tab (`tools/library/hud-area-draft.js`). Branch: `feature/218-run-hud-layout`.

## Module map

```mermaid
flowchart LR
  T["tokens.js<br/>status, minor, effect colours"] --> K["hud-kit-chips.js<br/>chip styles"]
  K --> C["chip.js<br/>StatusChip"]
  C --> P["hud-player-panel.js<br/>bottom panel"]
  C --> R["hud-roster-panel.js<br/>roster circles"]
  B["bar.js<br/>bar.life and the new bar"] --> P
  B --> L["hud-kit-hp-bars.js<br/>createLifeBar"]
  L --> E["hud-boss-panel.js<br/>enemy name bar"]
  W["well.js"] --> P
  O["portrait.js<br/>split rim"] --> P
```

## Build order

```mermaid
flowchart TD
  A["8 Board copy"] --> B["9 Smokes, red on today's HUD"]
  B --> C["10 Chip colours from tokens"]
  C --> D["11 bar.js: bar.life and the new bar"]
  D --> E["12 Bottom panel rebuild"]
  E --> F["13 Docs and changelog"]
  F --> G["npm run format, node tools/check.js, HUD smokes"]
```

## Current behavior

| Piece | Today | Source |
|---|---|---|
| Portrait | 116 px with the EXP ring, one rim colour | `hud-player-panel.js:Portrait` |
| Life meter | `bar.life` with the italic "HP" label, 12 art rows | `bar.js:LifeBarLabel`, `bar.js:LifeBarShape` |
| HP numbers | HudText 20, right of the bar | `hud-player-panel.js:LifeMeter` |
| Hit piece | Keeps the band colour, holds 1 s, then falls 0.4 s | `bar.js:LifeBarPiece`, `bar.css` `.hud-lifebar-piece` |
| Chips | The kit `Chip`, 70 x 24, the colours of `CHIP_STYLES` | `hud-kit-chips.js:Chip` |
| Chip bands | Fixed places at y 172 and y 238, two lines each | `hud-player-panel.js:ChipBand` |
| Move slots | 36 px wells, the B2 corner cursor on the active slot | `hud-player-panel.js:Slot` |
| Family badge | An image 2 px past the well, glyph #ffd23f | `icons.js:badge` |
| Lv and bond | Lv left of the portrait, the bond count under the Lv number | `hud-player-panel.js:Level` |
| Shake Off | HudText 30, 18 px left of centre | `hud-player-panel.js:ShakePrompt` |
| Silver and timer | HudText counts | `hud-player-panel.js:Silver` |
| Roster bar colours | The colours of `color.hp`, not the board's | `hud-roster-panel.js:MiniHpBar` |

## Part 8: Board copy (tools, direct edit)

- The facts on the area tab MUST state answers 13 and 14 of `218 - Slice Start.md`.
- The tab sample keeps Pikachu. The portrait story already shows the split rim.

## Part 9: Smokes first

The end-goal test in `218 - Slice Start.md` "Part 2" names each smoke. Jess MUST run them once before Part 10. Each rewrite MUST fail on the HUD of today.

| Smoke | Change | Reason |
|---|---|---|
| `tools/smokes/lib/hud.js` | Change | `readPlayerPanel` and `readBossBar` read the new pieces. The `PANEL` numbers go (R22). |
| `hud/player/panel-layout.js` | Rewrite | It checks the 116 px portrait and the old places today. |
| `hud/player/two-type-portrait.js` | New | No smoke checks the stroke of the portrait. |
| `hud/player/exp-strip.js` | New | No smoke checks EXP on the bar. |
| `hud/player/move-slots.js` | Rewrite | It checks 36 px wells and the corner cursor today. |
| `hud/player/status-chips-and-prompt.js` | Rewrite | It checks a 70 x 24 chip and `#efad00` today. |
| `hud/player/bad-poison-chip.js` | Rewrite | It checks the shade `#391042` today. |
| `hud/player/bad-band.js` | Rewrite | It checks 70 x 24 chips today. |
| `hud/player/good-band.js` | Rewrite | It checks 70 x 24 chips today. |
| `hud/player/net-stage-and-altar.js` | Rewrite | It checks 70 x 24 chips today. |
| `hud/boss/hit-cuts-piece.js` | Rewrite | It checks the 1 s hold today. |
| `hud/boss/brock-name-bar.js` | Change | The bar grows from 12 to 14 art rows. |
| `hud/boss/heal-grows-fill.js` | Change | The fill sits on the new track. |
| `hud/roster/benched-status-and-faint.js` | Change | It reads the burn colours from the tokens (R25). |

## Part 10: Chip colours from tokens

- `tokens.js` MUST hold the minor status colours as `color.statusMinor`, from `colours-canon.js:STATUS_TYPE_SWATCHES`.
- `tokens.js` MUST hold the effect colours as `color.effectRegen`, `color.effectCrit` and `color.effectDrop`, at their Fold Map landings.
- `hud-kit-chips.js:CHIP_STYLES`, `STAT_CHIP_STYLES` and `TEAM_EFFECT_STYLES` MUST read their colours from the tokens.
- The overflow chip MUST take `grey.slate` over `grey.panel`, as the board draws it.

| Chip | Today | New |
|---|---|---|
| CNF | `#d8b000` | `color.yellow.base` |
| DZE | `#1f9fe7` | `color.blue.base` |
| DRW | `#e73963` | `color.type.psychic.base` |
| TRP | `#adb5bd` | `color.type.normal.light` |
| REG | `#5fe08a` and its 55% shade | `color.green.light` over `color.green.dark` |
| LAN | `#ffb347` and its 55% shade | `color.type.fighting.light` over `color.type.fighting.dark` |
| PIN | `#ffd23f` and its 55% shade | `color.type.electric.light` over `color.type.electric.dark` |
| Stat chips | The canon stat ramps | Unchanged |
| Type guards | The type base over dark | Unchanged |
| Altar power | Its own colour, ramped | Unchanged: no Unified rule exists |

| Check | Answer |
|---|---|
| Reuses | `G.Tokens.color`, the Part 2 status tokens, `createChipReader` and `createEffectChipReader`. |
| New | The tokens above. |
| Not built | No new colour for the altar chip. |
| Cleanups | `chip.js:STATUS_COLOURS` and the colour override in `hud-roster-panel.js:readRow` go (R25). |

## Part 11: bar.js, the two bars

- `bar.life` MUST take the shape of `bars-draft.js:lifeRows`: the HP tab on an ink plate, a 5-row track and 14 art rows.
- `LifeBarLabel` MUST go, because the shape grid now holds the HP letters.
- A new bar MUST draw `run.hud.playerActive.bar` from `hud-exp-draft.js:EXP_ROWS`: the HP track, the EXP plate and the EXP strip.
- Both bars MUST take the Unified colours of decision 2026-11-19-155-bars-unified-and-the-hit-flash.
- A hit piece MUST flash white for 80 ms and hop up 4 px. It MUST then go grey and fall 40 px over 400 ms, with an 8 px drift to the right.
- `bar.js` MUST export the motion numbers, so the smokes read them (R22).
- `createLifeBar` MUST serve both bars. The piece takes no band colour.
- `pause-pokemon.js` also draws `LifeBar` in the pause detail panel. That bar takes the new look (R32). It grows from 24 to 28 px tall and stays 26 px clear of the portrait.

| Check | Answer |
|---|---|
| Reuses | `PixelShape`, `lifeBarFill`, `createLifeBar`, `hpBand` and the 3 x 5 letters of the board. |
| New | One bar export (Decision 2) and the shape grids. No bar in `js/` holds EXP today. |
| Not built | No change to `bar.timer` or `bar.exp`. |
| Where | `bar.js` owns the bars. `hud-kit-hp-bars.js` owns the frame read. |
| Size | `bar.js` grows from 225 to about 340 lines. |
| Cleanups | The `bar.js` header names the italic label and the 1 s hold. It MUST name the new look. |

## Part 12: The bottom panel rebuild

- `hud-player-panel.js` MUST place each piece by the stack of decision 2026-11-19-155-player-active-area-aligns-to-the-slots.

| Piece | New look | Source |
|---|---|---|
| Portrait | 88 px, a 4 px stroke in the type base, split for two types, no ring | answer 13 |
| Bar | The new bar, on the outer edges of the slots | decision 2026-11-19-155-hud-bar-one-bar-for-hp-and-exp |
| HP numbers | Silver 20, right of the bar, the current HP held still | the same decision |
| Chips | `StatusChip` in two fixed bands from the left edge of the slots | answer 14 |
| Move slots | The three other slots dim to 50% brightness. No cursor | decision 2026-11-20-155-move-slots-dim-the-inactive-and-wells-clear-the-bands |
| Wells | `G.Lib.Well`, 32 px, 6 px down, the badge in the corner of the well | the same decision |
| Lv | "Lv." Silver 20 in the Electric base, the number Silver 40 | the board |
| Bond count | Above the Silver count | the same decision |
| Silver | BoldPixels 32, 8 px over the portrait | the board |
| Shake Off | The badge in the Electric ramp at the centre of the slots, Michroma 20 | the same decision |
| Run timer | BoldPixels 16, dim, as today | the board |
| Held item | `square.item` with its name in Silver 20 | decision 2026-11-19-157-held-item-keeps-square-item |

- The panel MUST export its layout table, so the smokes read it (R22).

| Check | Answer |
|---|---|
| Reuses | `RoundPortrait` with `rimRight`, `StatusChip`, `G.Lib.Well`, `SlantedPanel`, `ItemSquare`, `TimerBar`, `PixelShape` and `createEffectChipReader`. |
| New | The layout table and the stack math. No kit helper places pieces in a stack today. |
| Not built | No change to the bond screen, the forget move screen or the canvas fallback. |
| Size | `hud-player-panel.js` stays near 500 lines. `hud-kit-chips.js` drops by about 80 lines (R26). |
| Cleanups | The file header names the EXP ring and the wireframe. It MUST name the board page. |

## Part 13: Docs and changelog

- `docs/HUD-STYLE.md` MUST describe the new look in these sections:
  - "Status chips"
  - "Effect chips"
  - "Character info panel", under Shapes, Motion and Panel sizes
  - "Enemy name bar", under Shapes and Motion
- `js/data/changelog.js` gets one entry for players.

## Rulings

| ID | Rule | Tag |
|---|---|---|
| R25 | The chip styles in `hud-kit-chips.js` own the chip colours. `chip.js:STATUS_COLOURS` goes. | [Proposed] |
| R26 | The kit `Chip` at 70 x 24 and its shape code go, because no caller remains. The canvas fallback keeps its own chips. | [Proposed] |
| R27 | A chip timer rounds to the 40 px width of `chip.status`. | [Proposed] |
| R28 | The wells use `G.Lib.Well`. `well.js` already names the move slots as a later user. | [Proposed] |
| R29 | Both bars share one piece and one fall animation in `bar.css`. | [Proposed] |
| R30 | The B2 corner cursor stays in the kit, because the pause menu and the menu windows use it. | [Proposed] |
| R31 | The badge square keeps `#2b3454` as a named constant (R23). | [Proposed] |
| R32 | The bar in the pause detail panel takes the new `bar.life`. Decision 2026-11-19-155-bar-life-keeps-the-b2-background-with-the-new-hp-part makes `bar.life` one piece, and the board lists `pause.pokemonDetail.lifeBar` as one of its places. | [Approved] |

## Decisions Needed

1. **Scope of the colour fold.** Decision 2026-11-18-155-unified-palette already sets the end colours for the whole UI. The open choice is when the other screens take them. The values below have users outside #218.

| Value | Today | Unified | Other places that show it |
|---|---|---|---|
| `color.hp.high` fill and shade | `#00fb49`, `#008a28` | `green.base` `#38d030`, `green.dark` `#1f721a` | the team cards of the pause menu (`RosterCard`) |
| `color.hp.middle` fill and shade | `#f3b200`, `#9a6110` | Electric `#fac000`, `#a37d00` | the team cards of the pause menu |
| `color.hp.low` | `red.base`, `red.dark` | no change | none |
| `color.hud.trackShade`, `color.hud.trackLight` | `#464646`, `#7f7f7f` | `grey.slate` `#495151`, `grey.mid` `#828282` | the EXP ring of the pause detail portrait, the light tone of the fainted rim, the scroll thumb rim in Run Info |
| `color.hud.lvFill`, `lvShade`, `lvDark` | `#f3b200`, `#9a6110`, `#6d5000` | Electric `#fac000`, `#a37d00`, `#a37d00` | `square.item` (the pause inventory, the pause detail, the item grids of the Main Menu Shop), `card.horizontal` (the team item slots of the Main Menu Inventory) |
| The glyph of the family badge | `#ffd23f` | `yellow.base` `#fff000` | each move icon from `icons.js`: the Team menu detail, the moves box of the pause menu, the Move Shop, the level-up cards, the Pokedex |

- The fainted rim has three more users:
  - a locked ball belt
  - an empty slot in the Team menu
  - a fainted card in the pause menu
- Decision 2026-11-19-157-held-item-keeps-square-item already moves the filled rim of `square.item` to `#fac000`.
- The HP green moves the most. The Electric fill moves 4.0 in CIEDE2000, so it looks almost the same. The track greys move less than 4.
- Option A: #218 folds the shared values. Each place in the table changes now, so the later #126 slices for those screens skip the colour step.
- Option B: #218 folds only its own pieces. The places in the table keep the colours of today until their own slice. A pause team card and a roster circle then show two greens.

2. **The library name of the new bar.** The bar primitives today are `bar.life`, `bar.timer` and `bar.exp`. `bar.exp` is the 4 px line of Exp Candy XP (#139 Part F), a different piece.
   - Option A: `bar.hpExp`. The name tells the look, as decision 2026-11-18-155-library-pieces-named-by-look asks, and it sits next to the different `bar.exp`.
   - Option B: `bar.player`. The name tells the one place, as `run.hud.playerActive.bar` does, and it shares no word with `bar.exp`.
