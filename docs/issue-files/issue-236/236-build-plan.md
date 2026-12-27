# #236 build plan: the End Run screen, the EV screen and the Morale panel

Issue: #236 (includes #181). Branch: `feature/236-run-review-design`. Status: [Approved] by Jess on 2026-12-07.
Rulings: decisions 2026-12-06-236-run-review-stays-end-run-screen-review and 2026-12-07-236-end-screen-mockup-picks (the looks, and the key answers of 2026-12-07).
The game code MUST NOT change before Jess approves this plan.

## 1. Red tests (written, run once)

The run on 2026-12-07 gave 23 failures in 30 tests. Each failure stops at the first missing seam, `G.EndRun.isFullyOpen`.

| Test | What it checks | Done-condition |
|---|---|---|
| `end-run/quit-screen.js` | The intro plays. A key skips it. No focus after the skip. Two Neutral library buttons. | D1, D7 |
| `end-run/quit-screen-keys.js` | A click in the intro only skips it. The first Enter focuses Run Review. Left, Right, Esc and Enter as before. | D7 |
| `end-run/end-run-look.js` (new) | The screen after the intro against its approved image. | D1 |
| `ev-screen/layout.js` | A bar under each copy total, none in an empty slot. Learn Positive and focused, Go Home Negative. | D2 |
| `ev-screen/fall-offers-learn.js` | No focus after the intro. The first Move_Right focuses Learn from the Loss. | D7 |
| `ev-screen/ev-screen-look.js` (new) | The EV screen against its approved image. | D2 |
| `run-review/opens-read-only.js` | The first Move_Left focuses Run Review. The Morale panel sits below the run stats. Its numbers equal the save before and after a quit. E, Q and a roster click change it. A member that has no copy shows "-". | D3, D4, D5 |
| `run-review/morale-after-fall-and-crash.js` (new) | The Morale numbers equal the save after a fall and after a real crash (180 failed frames). | D5 |
| `run-review/back-returns.js` | Back shows End Run at once, Run Review focused. | D6, D7 |
| `run-review/next-run-full-menu.js` | The next run's pause menu has no Morale panel. | D6 |
| `run-review/run-review-look.js` (new) | Run Review against its approved image. | D3, D6 |

The shared helpers changed in `tools/smokes/lib/end-run.js` and `tools/smokes/lib/ev-screen.js`. `keep-sell` and `evolve/move-flag-saved-on-quit` now press End Run buttons through `pressEndRunButton`, because a click in the intro only skips it.
The three look tests fail until Jess approves their first images (`node tools/run-smokes.js --update-looks end-run ev-screen run-review`, then the contact sheet).

## 2. Seams

| Seam | What it catches | What it misses |
|---|---|---|
| `G.EndRun.isFullyOpen()` (new) | The intro state: false while the intro plays, true after its end or a skip, true at once after Back. | The look of each intro step (Jess's feel test). |
| End Run and EV buttons: `.glitch-button` inside the screen, `data-action` on each button, the intent class | The library button, its order, its intent and the focus. | The CRT entry of the buttons. |
| `.ev-total-bar` | One total bar for each copy column. | The bar fill (the look test). |
| `[data-crt="morale"]`, `.pm-morale-title`, `[data-morale="friendship"]` and `[data-morale="fatigue"]`, each with `.pm-morale-before` and `.pm-morale-after` | The panel place, its title and its four values. | The After colors (the look test and the feel test). |
| `G.Copies.get` on the run copies, before and after the run end | F14: the panel numbers equal the save. | A win, because a win does not exist yet. |

## 3. Parts

```mermaid
flowchart LR
  A[G.Game endRun<br/>settleRun result] --> B[G.RunUI.showOver<br/>morale in its data]
  B --> C[G.EndRun review action]
  C --> D[G.PauseMenu.openReview<br/>onBack, morale]
  D --> E[G.PausePokemon<br/>review morale signal]
  E --> F[PokemonMorale panel<br/>for the shown member]
```

```mermaid
stateDiagram-v2
  [*] --> Intro: show
  Intro --> Open: the last button CRT ends
  Intro --> Open: a key or a click (skip, presses nothing)
  Open --> Hidden: a button press
  Hidden --> Open: Run Review Back (at once, Run Review focused)
```

### Part A: the button row keeps a "no focus" state (`js/ui/hud-kit.js:createButtonRow`)

| Item | Detail |
|---|---|
| Change | The focus MAY be -1 (no button). If the focus is -1: Move_Left focuses the first button, Move_Right focuses the last button, and Enter focuses the first button. Enter MUST NOT press a button when the focus is -1. |
| Reuses | `createButtonRow` itself. The EV screen keeps the focus 0 at its start, thus its keys do not change. |
| New | Nothing. The function grows about 6 lines. |

### Part B: End Run (`js/ui/end-run.js`, `css/pause-menu.css`)

| Item | Detail |
|---|---|
| Buttons | `GlitchButton`, intent Neutral, 320 x 54 px, 60 px apart, 180 px under the title top (the mockup numbers). The kit `SlantedButton` goes from this file. |
| Title | "EXPEDITION OVER", 88 px, line 100 px, centered top to bottom. Its red changes to the `color.red.base` token, its shadow to `color.grey.ink`. |
| Intro | A frozen `INTRO` table holds the mockup numbers. The title times in ms are dim 1000, flight 210, landing 240, shake 240 and beat 150. The overshoot at the impact is 112%. The flaky button times in ms are fail 130 and fail gap 90, for 1 or 2 fails. The dim goes to full `color.grey.ink`. The buttons use the pause menu CRT keyframes and its `panelMs` and `overlapMs`. One random button fails first. |
| CSS | The dim, slam, shake and CRT fail keyframes come from `tools/library/mockups.css` (the `lib-end-run-*` rules) into `css/pause-menu.css`, renamed to the `er-` prefix. The `INTRO` table sets the overshoot and the impact point (flight divided by flight plus landing) as CSS variables. Thus the CSS and the table cannot disagree. |
| Dim class | The intro dim gets its own class. The EV screen MUST NOT get the intro. |
| Phases | `intro`, then `open`. `isFullyOpen()` is true in `open`. A timer of the intro length moves the phase to `open`. |
| Skip | While the phase is `intro`, a `keydown` or a `pointerdown` on the window sets a skip flag. The `keydown` listener is in the bubble phase, and it ignores a repeat `keydown` (a held key). Thus the Enter that answers the End Run ask does not skip the intro. The next `keys()` call (or the pointer handler) ends every intro animation and sets `open`. The key of the skip MUST NOT move the focus. The click that follows the skip pointer MUST NOT press a button. |
| Focus | `show()` sets the focus -1. `reopen()` (Run Review Back) shows the screen at once in `open`, the focus on Run Review, with no intro. |
| Hover | A hover in `intro` does nothing. In `open`, a hover moves the focus as today. |
| Hide | `hide()` stops the intro timer, clears the skip flag and removes the skip listeners. `isFullyOpen()` is false while the screen is hidden. |
| Reuses | `createButtonRow`, `fitToStage`, the pause menu CRT keyframes. `GlitchButton` comes from `G.Lib.Button`, as in `pause-menu.js`, and the ready guard adds `G.Lib.Button.ready`. |
| Load order | `end-run.js` loads before `pause-menu.js` (`dev.html`). Thus End Run reads `G.PauseMenu.CRT` in `show()`, never when its module loads. |

### Part C: the EV screen (`js/ui/ev-screen.js`, `css/pause-menu.css`)

| Item | Detail |
|---|---|
| Buttons | `GlitchButton` (from `G.Lib.Button`, as in Part B), 240 x 54 px, 60 px apart, top 820. Learn is Positive and Go Home is Negative. Learn has the focus first (no change). |
| Backdrop | Full `color.grey.ink` at once, as the mockup backdrop. End Run is already black when Learn opens the EV screen. The EV screen MUST NOT play a dim or a fade. |
| Layout | The Columns pick: a label panel 330 px wide, then one `panel-clean` column for each team slot, 12 px apart, top 140, head 170 px, pad 12 px. |
| Faces | The library `RoundPortrait` (`portrait.round`), 96 px, stroke 4, in its type rim (split for two types). No ring. An empty slot keeps an empty face. |
| Total | "N / 510" in Michroma 18 px, then `.ev-total-bar`: a bar to 510 in the `end.evCell` bar look (the copy EVs white, the additions yellow). |
| Labels | The stat name white, the EVs left in `color.teal.base`, 24 px. |
| Cells | `end.evCell`, the Bar look: 190 x 64 px, the steps 28 px, the text 22 px, a bar of 104 x 6 px to 252 under the numbers. |
| Where | The cell and the bar stay in `ev-screen.js`, because the EV screen is their only user. |
| Rules | No change (PAUSE-MENU section 7). |
| Hooks | These class names stay: `.ev-row`, `.ev-cell`, `.ev-step`, `.ev-now`, `.ev-add`, `.ev-total`, `.ev-left`, `.ev-circle`, `.ev-empty`, `.ev-stat-name`. An empty column keeps an empty `.ev-total`, because the tests read the totals by slot. End Run keeps `.er-title`. |

### Part D: the Morale data path (`js/game.js:endRun`, `js/ui/run-ui.js`, `js/ui/pause-menu.js`)

| Item | Detail |
|---|---|
| Change | `endRun` gives the `settleRun` result to `G.RunUI.showOver` as `morale`. The End Run review action gives it to `G.PauseMenu.openReview(onBack, morale)`. `openReview` gives it to `G.PausePokemon`. `endReview` clears it. |
| Co-op | No change. Co-op keeps the old results card and gets no `morale`. |
| New | A `morale` argument on `openReview` and one setter on `G.PausePokemon` for the review data. |

### Part E: the Morale panel (`js/ui/pause-pokemon.js`, `js/ui/pause-menu.js:Columns`, `css/pause-menu.css`)

| Item | Detail |
|---|---|
| Place | A CRT panel `morale` under `runStats` in the middle column, only in Run Review. The in-run pause menu MUST NOT show it. |
| Content | The title "Morale" 30 px. A divider. The head "Before" and "After" in the title yellow. The rows "Friendship" (the number) and "Fatigue" (a whole percent), 14 px. Michroma for all text. 250 x 150 px, pad 14 px. |
| Lookup | The panel finds the shown member's `copyUid` in the review data. If the data has no entry, each value is "-". |
| Colors | The After friendship is `color.green.base` when it rose, `color.red.base` when it fell, white when it stayed. The After fatigue uses the gradient: green 0%, the Fighting type base 40%, red 80%, `color.red.dark` 100%. The Before values are white. |
| Reuses | The pause panel pieces of `PokemonRunStats`. CSS `color-mix()` (as `panel.css`) mixes the two gradient stops, thus no color parse helper is necessary. The red stop is `G.Friendship.TUNE.exhaustedFrom` (the exhausted line), and the orange stop is half of it. |
| New | `PokemonMorale` in `pause-pokemon.js`. The `wholePercent` export on `G.MenuTeamDetail`, so the code has one fatigue format. |

### Part F: remove `SlantedButton` (`button.slanted`) (Jess, 2026-12-07)

After Parts B and C, no screen uses `SlantedButton`. Jess ruled that this slice removes it.

| File | Change |
|---|---|
| `js/ui/lib/primitives/button/button.js` | Remove `SlantedButton` and `SLANTED_BUTTON`, and their lines in the header. `moveSlotRow`, `REST_RIM` and `FOCUS_RIM` stay, because the run HUD, `panel.slanted` and `RoundedButton` use them. |
| `js/ui/lib/primitives/button/button.css` | Remove the `.pm-button` rules. |
| `js/ui/hud-kit.js`, `js/ui/hud-overlay.js` | Remove `SlantedButton` and `SLANTED_BUTTON` from the kit and from `KIT_NAMES`. |
| `tools/library/stories/button.story.js` | Remove the `button.slanted` story. |
| `tools/library/fonts.js`, `tools/library/primitives.js`, `tools/library/glitch-draft.js`, `tools/library/stories/panel.story.js`, `js/ui/lib/primitives/panel/panel.js` | Comments and text that name `button.slanted` change to "the move slot shape". |

`panel.slanted` and `RoundedButton` stay (the HUD move slots, the Destroy header and `js/ui/menu-window-kit.js` use them).

## 4. Not built

| Item | Why |
|---|---|
| A win case for F14 | A win does not exist. D5 keeps the rule for the day a win exists. |
| An EV screen intro | No ruling asks for it. |
| Co-op screens | Deferred (CLAUDE.md, local-first). |

## 5. Size and touched-code cleanups

| File | Size now | Change |
|---|---|---|
| `js/ui/end-run.js` | 97 lines | About +70 (the intro and the skip). |
| `js/ui/ev-screen.js` | 306 lines | About +40. |
| `js/ui/pause-pokemon.js` | 583 lines | About +60. |
| `css/pause-menu.css` | 625 lines | About +120 (the keyframes, the EV columns, the Morale panel). |
| `js/ui/hud-kit.js`, `js/ui/pause-menu.js`, `js/ui/run-ui.js`, `js/game.js`, `js/ui/menu-team-detail.js` | | A few lines each. |

No file goes past 1000 lines. The plan adds no new file, thus `dev.html` and `NEED` do not change.
Touched-code cleanups: the end-run.js and ev-screen.js header comments change to the new look. The old `.er-buttons` and `.ev-panel` rules go when no element uses them. The `.ev-circle` class stays as a hook, but its old look goes.
In `js/ui/run-ui.js:showOver`, the one-letter parameter `r` changes to `ending` (CLAUDE.md naming rule), because Part D touches the function.

## 6. Docs at the slice close

`docs/PAUSE-MENU.md` section 7 (End Run, the intro, the keys, the EV screen, the Morale panel), GLOSSARY ("Morale panel"), the board pages (the drafts to "built"), STATE, TODO, DEVLOG and the #236 issue.
The #236 issue body changed on 2026-12-07, before the build: D3 to D6 say "Morale", and D7 follows the key ruling.

## 7. Risks

| Risk | Plan |
|---|---|
| A skip key also moves the focus in the same frame. | `keys()` reads the skip flag first and returns. |
| The skip click also presses the button under it. | End Run ignores the press of a click whose pointer went down in the intro. |
| After a click skip, the CSS `:hover` look can make the button under the pointer look focused, and the button can play its press look. No button has the focus. | Jess checks this in the D8 feel test. |
| The crash test needs 180 failed frames. A slow machine can need more than 3 s. | The test waits up to 8 s (`END_RUN.crashLimitMs`). |

## 8. Open decisions for Jess

None. Jess answered O1 on 2026-12-07: this slice removes `SlantedButton` (Part F).
