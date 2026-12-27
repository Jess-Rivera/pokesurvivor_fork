# #239 + #240 build plan: Settings, and Missions and Achievements, from library pieces

Issues: #239, #240 (under #126). Branch: `feature/239-240-settings-goals-library`. Status: [Approved] by Jess on 2026-12-08. Q1 and Q2 have answers (section 0). Built in commit 5d91568f, and Jess passed the feel test on 2026-12-08.
Rulings: decisions 2026-12-08-239-240-slice-opening, 2026-12-08-239-settings-design, 2026-12-08-240-goals-design and 2026-12-08-254-missions-rework-own-branch.
Designs: the board pages mockups/settings, mockups/goals, primitives/sliders, primitives/toggle-buttons and primitives/tabs.
The game code MUST NOT change before Jess approves this plan.

## 0. Answers (Jess 2026-12-08)

| # | Question | Answer |
|---|---|---|
| Q1 | The top bar user pill (`#user-pill`) opens the Profile tab (`js/game.js` line 1670). What does a click do? | Nothing. `css/bw-menu.css` line 208 hides the pill in the top bar. Thus the build deletes the click handler at `js/game.js` line 1670. |
| Q2 | Do the Spanish mission and achievement texts become English in this slice? | Yes. Part E lists the strings. |

## 1. Tests (written first, after Jess approves this plan)

Step 1 of the build writes these smokes and runs them one time. Each smoke MUST fail on the current code. Then the build starts.

| Test | What it checks | Done-condition |
|---|---|---|
| `settings/each-tab.js` (new) | Graphics: a key press flips Vignette, and `G.Settings.get('vignette')` and the stored settings change. Controls: Right moves Tooltip Delay one step. Sound: Enter on Mute All mutes, and `G.Audio.settings.muted` is true. Account and About: their buttons are `.glitch-button`. Each tab: the rail, the rows and the hint box are library pieces. `#scr-settings` has no `.st-` element. | 1, 2, 6 |
| `settings/keys.js` (new) | Q and E change the tab. Up and Down move the cursor between rows. Left and Right change a cycler and a toggle button group. A click picks a value. Esc closes the screen. | 6 |
| `settings/key-capture.js` (new) | Enter on a key row waits for a key. The next key changes the binding. Esc cancels the wait. A reserved key shows the refusal toast by the row. | 2 |
| `goals/missions-claim.js` (new) | The Missions tab shows 3 daily and 2 weekly rows. The test sets one mission to done in the save. Enter on its Claim adds the coins, and the row shows Claimed. | 4 |
| `goals/achievements.js` (new) | E opens the Achievements tab. The grid shows one card for each achievement of the category. Right on the cycler changes the category and the cards. No Profile tab exists. | 4, 6 |
| `tooltips/delay-slider.js` (changed) | The test reads the new slider piece, not `input[type=range]`. | 2 |

All smokes run on file:// (memory "Test on file://"). The visual check is the feel test of Jess. The slice adds no look test.

## 2. Seams

| Seam | What it catches | What it misses |
|---|---|---|
| `G.SettingsUI.open(tab)`, `isOpen`, `close` (kept), tab ids `gfx`, `ctl`, `sound`, `acc`, `about` (kept, the pause menu and a smoke use them) | The open tab and the screen state | The tab change motion |
| `data-setting` on each Settings row: the `G.Settings` key, `music`, `sfx` and `muted` for the `G.Audio` rows, `key:<action>` for a key row. `data-row-kind` (toggle, choice, slider, key, info, action) | The row for each setting and its piece | The look |
| `data-hint-box` on the hint box. `data-cycler-next` on the right arrow of `field.cycler` | The hint box and a click on a cycler | The look |
| `slider.track`: `role="slider"` and `aria-valuemin`, `aria-valuemax` and `aria-valuenow` (the stored hundredths), `data-slider-readout` on the readout | The slider value | The drag motion |
| `data-rail-tab` and `data-open` on each tab (the board names) | The open tab | The motion |
| `data-cursor-shown` on the row, tab or card under the keys' cursor (the shop seam, `tools/smokes/lib/shop.js`) | The cursor place on each screen | The `cursor.bar` look |
| `G.GoalsUI.open(tab)` (kept), tab ids `missions`, `ach` | The open tab | The motion |
| `data-mission="daily-0"` (and so on) and `data-claim` on the Claim button | The claim | The toast look |
| `data-achievement="<id>"` on each card, `data-category="<category id>"` on the cycler | The grid and the category | The medal art |

## 3. Parts

```mermaid
flowchart TD
  P1[Part A: new pieces<br/>slider.track, toggle.button,<br/>tab.rail, field.cycler] --> W[Part B: TabbedWindow<br/>in G.MenuWindowKit]
  W --> S[Part C: Settings screen<br/>js/ui/settings-ui.js]
  W --> G[Part D: Missions and Achievements<br/>js/ui/goals-ui.js]
  S --> X[Part E: delete old markup and CSS,<br/>strings, docs]
  G --> X
```

### Part A: the new library pieces (ports from the board)

| Piece | File | Source on the board | Notes |
|---|---|---|---|
| `slider.track` (`G.Lib.Slider`) | `js/ui/lib/primitives/slider/slider.js` and `slider.css` (new) | `tools/library/slider-draft.js` | Props: share, readout, state (rest, cursor, held), width, onChange. A drag and a click on the track set the share. The screen sets the step. |
| `toggle.button` (`G.Lib.ToggleButton`) | `js/ui/lib/primitives/toggle/toggle-button.js` and `toggle-button.css` (new, beside toggle.power) | `tools/library/toggle-button-draft.js` | Look A. The move: close 40 ms, slide 60 ms, open 60 ms (`TOGGLE_BUTTON_MOVE`). |
| `tab.rail` (`G.Lib.Tabs`) | `js/ui/lib/primitives/tabs/tabs.js` and `tabs.css` (new) | `tools/library/tabs-draft.js` | Look A, 240 x 54. The change: 200 ms in total (`TAB_CHANGE`). The old tab closes while the new tab opens. |
| `field.cycler` (`Cycler` in `G.Lib.Field`) | `js/ui/lib/primitives/field/field.js` (grows about 30 lines) | `cyclerHtml` in `tools/library/settings-mockups.js` | The `field.text` box, the chevron arrows on the two sides, the value in the middle. The keys' cursor turns the edge yellow. |

- Reuses: `G.Lib.Pixels` (the chevron art), `G.Tokens` (the colors), `G.Lib.Toggle` (`toggle.power`), `G.Lib.Button` (`button.glitch`), `G.Lib.Bar` (`bar.timer` as the fill of the mission and achievement bars, in a `panel.clean` track), `G.Lib.MenuCursor` (through `createMenuCursor`).
- Each new file needs a `dev.html` tag, an `index.html` tag, a `NEED` entry in `js/main.js` and the build list. The board drafts stay as they are.

### Part B: one window for the two screens (`js/ui/menu-window-kit.js`)

- New: `TabbedWindow` in `G.MenuWindowKit`. It draws the 1340 x 820 `panel.clean` window: the title, the divider, `tab.rail`, the content area (a `ScrollBox`) and Back (`button.glitch` Neutral, no key mark).
- Q and E change the tab, as in the Main Menu Shop (`js/ui/gacha-ui.js` line 259). The rail does not wrap at its ends.
- Why here: the kit already holds the shared pieces of the windows on the Main Menu. The file grows from 332 to about 420 lines.

### Part C: the Settings screen (`js/ui/settings-ui.js`)

- The screen draws with Preact into one host in `#scr-settings`, as `js/ui/shop-ui.js` does (`preact.render`, `createMenuCursor`).
- Each row comes from one table entry: the label, the hint, the kind and the setting key. Decision 2026-12-08-239-settings-design gives the piece for each kind:

| Kind | Piece | Rows |
|---|---|---|
| More than 2 values | `field.cycler` | Quality, DPS Panel Position |
| 2 values | `toggle.button` | Fullscreen |
| On or off | `toggle.power` | Damage Numbers, Shake & Flash, Vignette, Team Menu Background, Level Up Starburst, Show FPS, DPS Panel, Auto Shake Off, Mute All |
| Number | `slider.track` and its readout | DPS Panel Opacity, Tooltip Delay, Music, Effects |
| Key | `button.glitch` Neutral, 170 px, "Press a key…" while it waits | the 22 actions of `G.Input.actionList` |
| Action | `button.glitch` | Key Layout (Compact, Full, Reset), Sign In or Create Account, Sign Out, Delete Account (Negative), Legal Notice, How to (the iPhone fullscreen tip) |
| Info | label and value | Status, Nickname, Account Type, Save, Version |

- The hint box shows the hint of the row under the cursor or the mouse. The hint text is plain text (the `<b>Auto</b>` mark goes).
- The Controls tab MUST NOT draw the Touch heading, Joystick Size or Place Buttons. `G.LayoutUI` and the `stick` setting stay until #212 deletes them.
- Keys: Up and Down move between rows. Left and Right change a cycler, a toggle button group, a slider (one step) and `toggle.power`. Enter presses a button and flips `toggle.power`. Esc closes the screen, or cancels a key capture.
- Kept as they are: `startCapture`, `keyName`, `ACTION_LABEL`, `keyConflicts`, `toggleFull`, `iosTip`, `leave`, the Account and Delete Account logic, `VERSION`.
- Touched-code cleanups: the comments become English where they are not. The one-letter names in the touched lines get English names (`lo`, `kr`, `kc`, `kf`, `del`, `out`).

### Part D: the Missions and Achievements screen (`js/ui/goals-ui.js`)

- The screen uses `TabbedWindow` with the title "Missions" and two tabs, Missions and Achievements.
- Missions: the Daily and Weekly headings, each with "Refreshes in …" (`untilText`, kept). Each mission is one raised row: the text, the bar, the count, the coin prize and one button:

| Mission state | Button |
|---|---|
| Done, not claimed | Claim, Positive. A press calls `G.Progress.claim`, plays `buy` and shows "Reward claimed!" (as today). |
| Daily, not done, swap unused | Swap, Neutral. A press calls `G.Progress.reroll`. |
| Not done | In Progress, disabled |
| Claimed | Claimed, disabled. The row dims. |

- Achievements: the summary line "{got} of {all} achievements", the category `field.cycler` ("Collection 4/10"), and the grid of cards, three across. A card has the medal (`G.Icons` medal1 to medal3, medalOff), the name, the text, the bar or "Unlocked!", and the coin prize. A card MUST NOT show a title prize.
- Deleted: the Profile tab (`profile`, `pickFav`, `save`) and its tab button. `G.ProfileUI` (the online public profile) stays as it is, out of scope. The save fields `save.profile.favs` and `save.profile.title` stay in the save (#255).
- `js/ui/menu.js` line 25: the Missions line becomes "Missions and achievements".
- `js/game.js` line 1670: the build deletes the click handler of `#user-pill` (Q1).

### Part E: old markup, CSS, strings and docs

| Item | Change |
|---|---|
| `dev.html`, `index.html` | `#scr-settings` and `#scr-goals` keep their section and get one host each. The old tab, body and hint markup goes. The `css/bw-settings.css` link goes. |
| `css/bw-settings.css` | Deleted (done-condition 3). |
| `css/style.css` | The `#scr-goals` rules (`.goals-h`, `.mission`, `.ach`, `.ach-grid`, `.filters`, the Profile tab rules) go, but only the rules that no other screen uses. |
| `js/data/missions.js` | The `text` templates of the daily and weekly missions become their English text from `lang-en.js`. |
| `js/data/achievements.js` | The 30 names, the 30 texts, the 4 categories in `CATS` and the titles become their English text from `lang-en.js`. The Spanish comments become English. |
| `js/systems/progress.js` | The "mission done" and "achievement" toasts in `advance` and `checkAch` become English. |
| `js/data/lang-en.js` | The entries for the Spanish strings that this slice replaces go, when no other file uses them. |
| Docs | `ONBOARDING.md` (the new files), `GLOSSARY.md` (`slider.track`, `toggle.button`, `tab.rail`, `field.cycler`), `STATE.md`, `DEVLOG.md`, the #239 and #240 issue bodies at the slice close. |

## 4. Not built

| Item | Where |
|---|---|
| The Touch rows and the touch code | #212 |
| The favorites, the title picker and the public profile preview | #255 (deferred, cloud phase) |
| The missions rework | #254 |
| A look test for each screen | The feel test of Jess is the visual check (slice opening). |

## 5. Risks

| Risk | Answer |
|---|---|
| Q and E are also Previous attack and Next attack. | The game reads the attack keys only in a run. While Settings is open over the pause menu, `js/game.js` line 1039 reads only Esc. |
| `settings-ui.js` is 555 lines. The Preact rewrite can grow it. | The row table makes it shorter. If it passes 1000 lines, the build stops and asks Jess. |
| `G.Settings` and `G.Audio` save as before. | The screen calls the same `G.Settings.set`, `G.Audio.setVolume` and `G.Audio.toggleMute`. The smokes check the stored values. |
