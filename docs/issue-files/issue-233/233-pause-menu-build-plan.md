# #233 Pause menu build plan

Issue: #233 (covers #227). Branch: `feature/233-pause-menu-library`. Done-condition: #233 D1 to D14.
Layout source: board page `mockups/pause`, decision 2026-12-06-233-pause-menu-mockup-rulings.
End-goal tests (written, red today): `tools/smokes/pause/opening-steps.js`, `tools/smokes/pause-inventory/store-tooltips.js`.
Plan check: `233 - Pause Menu Build Plan Check.md` (revision 2 answers each finding, see section 8).

## 1. Module map after the build

```mermaid
flowchart LR
  Game[js/game.js] -->|open, close, keys, wire, answerPauseKey| Menu[pause-menu.js<br/>shell, CRT, buttons, asks]
  Menu --> Roster[pause-pokemon.js<br/>roster, hex, boxes, run stats]
  Roster -->|hex and boxes as children| Detail[menu-team-detail.js<br/>PausePanel]
  Menu --> Bags[pause-inventory.js<br/>held square, three pockets, moves]
  Menu --> Info[pause-run-info.js<br/>pause.runInfoDetailed]
  Bags --> Kit[hud-kit-items.js<br/>Pocket]
  Menu --> Ask[G.UI.ask<br/>modal.dialog.negative]
  RunUi[run-ui.js] -->|openReview| Menu
```

Load order: `menu-team-detail.js` loads first. `pause-pokemon.js` calls `G.MenuTeamDetail.PausePanel` and gives it the hex and the two boxes as children (the `ShortPanel` pattern). Thus no module reads a later module.

## 2. The 9 CRT panels

| Column | Panels, top to bottom | `data-crt` |
|---|---|---|
| 1 | The roster | `roster` |
| 2 | The detail panel | `detail` |
| 3 | The held item square, the berry pocket, the team items pocket, the Trash pocket, the button panel, `pause.pokemonRunStats` | `heldItem`, `berries`, `teamItems`, `trash`, `buttons`, `runStats` |
| 4 | `pause.runInfoDetailed` | `runInfo` |

## 3. Parts

| # | File (why the owner) | What changes | Reuses | New |
|---|---|---|---|---|
| P1 | `js/ui/pause-menu.js` (the shell of the menu) | The Poke Ball, its caps, its two open steps and the in-ball answers go. The shell places the four columns of section 2, centered on the 1920 x 1080 stage. The button panel is `panel.clean` and holds three `G.Lib` glitch buttons (Resume and Settings Neutral, End Run Negative). The dim of today stays behind the menu (Q7). | `fitToStage`, `wire`, `blockResume`, `answerPauseKey`, `openReview` and their callers in `js/game.js` | A CRT table (160 ms for each panel, 50 ms between starts). A shuffle for the entry order. |
| P2 | `js/ui/pause-menu.js` | End Run calls `G.UI.ask`: title "End Run?", `ok` "End Run", `cancel` "Cancel", and the note from the rulings. If the Trash pocket holds items, Resume calls `G.UI.ask`: title "Destroy Items?", the body, `ok` "Destroy Items", and the note. | `G.UI.ask` (the negative intent opens on Cancel), `G.PauseInventory.destroyPocket` | `G.PauseInventory.trashNames()`: the names of the Trash pocket items, for the note. |
| P3 | `js/ui/pause-menu.js` exports | `isAsking` becomes "a pause menu ask is open in `scr-ask`". `askedSide` and `answerNo` go. `OPEN_MS` and `CLOSE_MS` go, and the CRT table takes their place. | `pause-inventory.js` `menuReady` reads `isAsking` | None |
| P4 | `js/ui/pause-menu.js` `answerPauseKey` | The pause key (P) reaches `togglePause` before `keys()`, and `G.Lib.Dialog` does not stop P. Thus, while a pause menu ask is open, `answerPauseKey` MUST return true and do nothing. Esc stays the back-out of the dialog. | `G.UI.isOpen('scr-ask')` | None |
| P5 | `css/pause-menu.css` (the pause rules) | Remove only the pause menu rules: the ball, the caps, the slides, the steps, `pm-team-card`, `pm-inv-*`. Keep `.pm-stage` (8 screens, the ask dialog and the tooltip layer use it), `body.pm-open`, `body.er-open`, `.er-*` and `.ev-*`. Add the board CRT keyframes (`lib-pause-crt` in `tools/library/mockups.css`): a dot, a line, then the panel. Entry: `ease-out` and a delay for each panel. Exit: the same keyframes, `reverse`, delay 0. | The board keyframes | The column layout rules |
| P6 | `js/ui/menu-team-detail.js` (the owner of the Team menu panel, D2) | Add `PausePanel` (549 x 975), a sibling of `Detail` and `ShortPanel`. `Detail` needs the `menu` object of the Team menu, and one panel for the three uses needs several boolean flags. Top parts: the two type bars, the name, the run level ("Lv." in the top deep end), the HP bar (no EXP) and the type chips. Middle and bottom parts: the children (P7). The Q and E arrows go in the bottom deep end. Their key marks read `G.Input.keyLabel`, because the player can change the keys. No EXP ring. | `PanelBars`, `TypeBar`, `typeRims`, the chips, `NameText` (`G.MenuTeamSlots`, no pencil), `createLifeBar` (the HP bar of the detail panel today, and `refreshLife`) | `PausePanel`, the run level part |
| P7 | `js/ui/pause-pokemon.js` (the owner of the Pokemon views of the pause menu) | Remove `DetailPanel`, `TeamPanel` and the old panel size constants (`DETAIL`, `COLUMN_LEFT`, `COLUMN_RIGHT`, `HEX_BOX`, `MOVES_BOX`, `CARDS_BOX`). `Hex`, `MoveList` and `CardsTakenBox` take their box size as a prop, from the sizes of the board (`main.team.detail` pause props). Cards Taken and Moves become two `panel.pixel` boxes in the first type. | `Hex`, `hexNumbers`, `MoveList`, `CardsTakenBox`, `runStatsNumbers`, `runStatsRows`, `select`, `step`, `read` | A size table for the three boxes |
| P8 | `js/ui/pause-pokemon.js` | Add the roster column: six `portrait.round` faces (96 px, the rim in the types, the `selected` state and the shimmer on the shown Pokemon). Each face is the drop place `team:<slot>`. The Pokemon on the field gets the `cursor` state of the portrait, as the team panel of today does (Q5). Add `pause.pokemonRunStats` (250 x 392): the name in `font.silver`, a divider, the twelve rows. | `G.Lib.Portrait` (`selected`, the split rim, `exhausted`) | `RosterColumn`, `PokemonRunStats` |
| P9 | `js/ui/pause-inventory.js` (the owner of the items and their moves) | Replace the three 2 x 2 grids by four panels: the held item square (`square.detail`), the berry pocket, the team items pocket and the Trash pocket. The click and drag moves stay. The places stay: `held:<slot>`, `team:<slot>`, `berry:<index>`, `run:<index>`, `pocket:<index>`. Each pocket shows only its bought wells, as the run screen does (Q2). The Trash pocket shows 4 wells. | `move`, `putDown`, `cancelCarry`, `CarryGhost`, the tips, the Team and Player swaps | Four panel components |
| P10 | `js/ui/hud-kit-items.js` | `Pocket` takes an optional `tip`, `attrs` and `className` for each well. The run HUD passes none. Thus the run screen does not change. | `Pocket`, `pocketSize`, `G.Lib.Well` | None |
| P11 | `js/ui/lib/tokens/tokens.js` | The Trash pocket ramp `color.attackStatus` is only on the board. Add it to `G.Tokens` from the canon values (`tools/library/colours-canon.js`). | `G.Tokens.ramp` | The `color.attackStatus` ramp (light, base, dark) |
| P12 | `js/ui/pause-inventory.js` | The tooltip of a team item has the name (title), the description, then the `G.Items.runHud` tracker text in `color.teal.base`. | `G.Items.runHud`, the tooltip layer (a line can be an element) | None |
| P13 | `js/data/items.js` `runHud` | The inactive text of Brass Knuckles and Sharp Scissors changes to "inactive, needs 3+ team". A comma replaces the em-dash (Q3). The canvas run item panel (`js/ui/hud.js:1240`) also reads this text. | None | None |
| P14 | `js/ui/pause-run-info.js` | `Panel` becomes `pause.runInfoDetailed`: `panel.clean` (549 x 975), a pinned header (the run and its time in the title yellow), the sections in a scroll box and the teal `scroll.bar`. The sections and the snapshot do not change. | `sections`, `snapshot`, the kit `ScrollBox` | None |
| P15 | `js/ui/pause-menu.js` `keys` | `cycle_prev` (Q) selects the previous Pokemon. `cycle_next` (E) selects the next Pokemon. Up and Down move the button focus. Enter presses the focused button. A and D do not select a Pokemon (Q1). | `G.Input.action`, `pokemon.step` | None |
| P16 | Run Review (D12) | `openReview` shows the new layout. The berry pocket, the team items pocket and the Trash pocket do not show. The held item square (its tooltip only), `pause.pokemonRunStats` and the button panel (one Back button) show, as today. Nothing takes an item. | `setReadOnly`, `leaveReview` | None |
| P17 | `dev.html` | The four pause scripts move after `js/ui/menu-team-detail.js` (line 953). The build reads this list. | | |

D13: the slice touches no Spanish key. The two `G.T` calls (`menu-team-detail.js:145`, `pause-run-info.js:181`) are outside the changed parts.

## 4. Tests (D14, updated in place)

| Folder | Files | Change |
|---|---|---|
| `tools/smokes/lib/` | `setup.js` `isPauseMenuSettled` | It waits for the `[data-crt]` animations only. The shimmer of the `selected` portrait does not stop. |
| | `pause-menu.js`, `pause-inventory.js` `SLOT`, `pause-detail.js`, `end-run.js` | The selectors of the new panels. `end-run.js` loses the ball geometry. |
| `tools/smokes/pause/` (12) | `closing.js`, `escape-mid-close-reverses.js` | They time the CRT exit, not `CLOSE_MS`. Esc during the exit does nothing (Q4). Thus `escape-mid-close-reverses.js` changes to that behavior. |
| | `enter-presses-focused-button.js`, `focus-keys-and-hover.js`, `resume-button.js` | The new button panel |
| | `pause-menu-look.js` | A new approved image (the home machine only) |
| `tools/smokes/pause-detail/` (19) | `switching-pokemon.js` | Q and E (D7) |
| | `team-panel.js` | It becomes the roster column test. |
| | The hex, Cards Taken, run stats and tooltip tests | The new selectors |
| `tools/smokes/pause-inventory/` (17) | `escape-asks-in-ball.js`, `no-and-resume-ask.js`, `destroy-empties-pocket.js`, `pocket-tooltip-while-asking.js` | The `G.UI.ask` dialog (D8). `no-and-resume-ask.js` also presses P while the dialog is open (P4). |
| | The drag and click tests | The new places |
| `tools/smokes/end-run/` (7) | `ask-answered-no.js`, `ask-focus-keys.js`, `ask-side-random.js`, `ask-slides-into-ball.js` | The agent removes these four (Q6). The `modal.dialog` smokes in `tools/smokes/ask/` cover the dialog. |
| | `end-run-fits-window.js`, `quit-screen.js`, `quit-screen-keys.js` | The new End Run button only |
| `tools/smokes/run-info/` (7) | All | The selectors of `pause.runInfoDetailed` |
| `tools/smokes/run-review/` (3) | All | The new layout, read-only (P16) |

## 5. Not built

- #100 (the FPS counter). Out of this slice.
- A `panel.pixel` bag for the held item square. The ruling keeps it open (O7). No issue until Jess asks for one.
- The Run Review design (#236).
- The Team summary screen of co-op (`scr-pause`). Multiplayer is deferred.
- A library home for the CRT keyframes. The pause menu is the only user. A second user moves them to `G.Lib`.

## 6. Risks

| Risk | Plan |
|---|---|
| P with an ask open closes the menu under the dialog. | P4, and the P press in `no-and-resume-ask.js`. |
| Other screens use `.pm-stage` and the End Run and EV rules in `css/pause-menu.css`. | P5 keeps them. |
| `menu-team-detail.js` grows from 564 lines to about 680. | Under 1000 lines. No split. |
| The size props of `Hex`, `MoveList` and `CardsTakenBox` change their look. | The hex and box smokes and Jess's feel test |

## 7. Touched-code cleanups and docs

- The comment header of each touched file changes to the new layout.
- `js/ui/pause-menu.js` loses `END_RIM`, `GREY_RIM`, the answer tables and the ball geometry.
- At the slice close: docs/PAUSE-MENU.md sections 1 to 5 and 7, the `mockups/pause` page note ("DRAFT for approval"), STATE.md and the #233 and #227 comments.

## 8. Plan check findings

| Finding | Answer |
|---|---|
| 1 (blocker) | Section 4 adds `tools/smokes/end-run/`, `lib/end-run.js` and `tools/smokes/run-info/`. Q6 removes the four in-ball ask smokes. |
| 2 | P4 |
| 3 | Section 1 load order. P6 takes children. |
| 4 | P7 size props |
| 5 | P6 uses `NameText`. |
| 6 | P6 reuses `createLifeBar`. |
| 7 | Section 4, `isPauseMenuSettled` |
| 8 | P16 |
| 9 | P5 |
| 10 | P2 `trashNames()` |
| 11 | Section 2. The dim stays (Q7). |
| 12 | P11 |
| 13 | Section 7 |
| 14 | P3 |
| 15 | P13 |
| 16 | The "File (why the owner)" column, the D13 line and section 5 |
| 17 | P6 (why a sibling, `G.Input.keyLabel`) |

## 9. Decisions (Jess 2026-12-06)

| ID | Question | Answer |
|---|---|---|
| Q1 | Do A and D select a Pokemon? | No. Only Q and E. |
| Q2 | The wells of each pocket | Only the bought wells, as the run screen. |
| Q3 | The inactive text | "inactive, needs 3+ team" |
| Q4 | Esc during the exit | Nothing |
| Q5 | A mark for the Pokemon on the field | Yes |
| Q6 | The four in-ball End Run ask smokes | Remove them. The `modal.dialog` smokes cover the dialog. |
| Q7 | The backdrop | The game dims the frozen run behind the menu, as today. |
