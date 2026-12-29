# DEVLOG

Log of each working session. Append new entries at the END (the file is no longer reverse-chronological).
Keep each entry to about 6 lines: what changed, what was decided, what broke, where we stopped. Details go in DECISIONS or the harness.
Older entries were rotated to docs/devlog-archive.md (latest rotation 2026-12-19). Rotate again when this file passes about 40 KB.

---

## 2026-12-05 (Quick, work): #223 STE structure linter
- Changed: built `tools/ste/` for #223 (`lint.py`, `rules.md`, fixtures and the danyuchn MIT notice).
  `eslint.config.js` now ignores `.ste/`. Filed #224 (Issue 9 dictionary, P15) and #225 (rewrite fidelity).
- Decided: grill rounds give no recommended answer. An `_Avoid_` word MUST NOT name the term above it. Two
  decision files. The Quick agent gained the Mode 2 rules P17 to P19.
- Broke: P9 missed a noun stack, because spaCy read "stat" as a verb. R47 counts runs of adjacent nouns instead.
- `tools/` changed and `js/` did not. Jess ran the self-test and `node tools/check.js` at work, and both passed.
- Stopped at: an early merge of `chore/223-ste-lint-structure` into `feature/126-ui-work-2`. #223 waits on the
  home self-test.

## 2026-12-05 afternoon (Quick, work): #218 run HUD layout and the bottom panel
- Changed: built #218 on `feature/218-run-hud-layout`. The roster moved to the top left, both pockets to the
  bottom right, and the DPS panel took the new `DPS Panel Position` option. The bottom panel took the #155 board
  look, with `bar.hpExp`, the new `bar.life` and `chip.status`. The shared HP, track, Lv and badge colours moved
  to the Unified palette. Filed #226 and #227.
- Decided: two decision files (the #218 slice start and the bottom panel fold-in).
- Broke: `bar.js` asked the tokens for a colour for each blank art cell, so each bar threw and every run test
  failed. A blank cell now takes no paint. `js/`, `css/` and `tools/` changed. Jess ran check.js and the smokes.
- Stopped at: #218 in Needs Playtest after the first feel test. The pause look image needs approval at home.

## 2026-12-05 late afternoon (Quick, work): #217 and #218 closed, #228 filed
- Changed: Jess feel-tested #217 and #218, and both passed. Jess closed both and merged #218 into
  `feature/126-ui-work-2` with `--no-ff` (dca34b23). Filed #228 under #126 for the Move Trainer and TR Shop screens.
- Decided: the second in-run shop is the `TR Shop` (decision 2026-12-05-228-tr-shop-name). GLOSSARY.md holds the term.
- Another Quick chat replaced the #223 linter with `.claude/skills/asd-ste100` (54a2cf74). #223, #224 and #225 closed as not planned.
- No `js/` or `tools/` change in this chat. The commit is docs only, so check.js did not run for it.
- Stopped at: the pause look image waits for approval at home. Next: pick a #126 slice.

## 2026-12-05 evening (Quick, work): #228 slice opening
- Changed: Jess opened #228 on `feature/228-run-shops`, cut from `feature/126-ui-work-2`. Two grill rounds and one follow-up set the goal, the done-condition and the end-goal test. The new #228 body holds rulings R1 to R12.
- Decided: decision 2026-12-05-228-shop-refusals-and-key-overlays. A refused shop pick takes the cursor and shows a toast. Each pick target shows its key as a corner overlay. Reroll gets a `reroll` action that the player can bind (default R), in both shops and on the level-up screen.
- The forget-move look file points at the new decision. The tree check at the start found no uncommitted work. The three "Trim the asd-ste100 skill" commits each change different files, so they stay.
- No `js/` or `tools/` change. The commits are docs only, so check.js did not run.
- Stopped at: the 3 board pages in `run-shops-draft.js` are the first build step.

## 2026-12-06 (Claude Code, home): #229 STE linters, hooks and chat work mode
- Changed: `tools/ste-lint.py` gets more hard checks and the STE word count, and keeps only the standard library. New `tools/ste-lint-grammar.py` (spaCy and the ASD dictionary) and `tools/ste_dictionary_extract.py`. New hooks `ste-lint-after-write.js` and `ste-lint-commit.js`, and a gate for STE docs.
- Decided: decision 2026-12-06-ste-linters-hooks-and-chat-work-mode. Chat uses STE from `/asd-ste100` until Jess types `no-ste`. The hooks use the medium model on the edited lines. Build plans get one transformer run.
- Broke and fixed: the first commit hook stopped commands that only contain the words "git commit". It now uses the heredoc strip of `guard-git.js`, which moved to `lib.js`.
- Merged #229 into `feature/228-run-shops` (2ccfd4bc). check.js passed.
- Stopped at: the #228 board pages. No page edit started. STATE.md lists the keys and the touch points.

## 2026-12-06 (Claude Code, home): #228 board pages approved
- Changed: the 3 pages in `run-shops-draft.js` show the key overlays, the `TR Shop` title and the opening and default states. They also show the status icons, an anchored refusal and the TR price for each Pokemon. New `tools/make_learn_status_icons.py`. The Tooltip page lost its Unified tab. CREDITS.md credits the Noun Project icons.
- Decided: decision 2026-12-06-228-shop-steps-and-learn-status. Each shop has two steps. The shops show no tooltip. Each shop refusal is a red anchored toast.
- Found: `G.Shops.price` depends only on the slots filled, not on the move. Thus the four cards always show one price.
- Stopped at: the end-goal smokes. Jess approved the pages.

## 2026-12-06 (Claude Code, home), #228 build plan approved
- Wrote the #228 build plan (`docs/AI Outputs/Issue-228/228 - Run Shops Build Plan.md`) in STE.
- The plan check found a blocker: a key that closes the shop at keydown also reaches the run (Esc pauses, Space dodges).
  Version 2 adds Part 6 (`game.js` resumes the run one frame later) and answers each other finding.
- Jess ruled O1 to O10 (decision 2026-12-06-228-shop-step-rules-from-the-build-plan) and agreed A1 to A7.
- No code changed. Next: a new session builds #228, the end-goal smokes first.

## 2026-12-06 (Claude Code, home), #228 build: Parts 0 to 7
- Part 0: 9 end-goal smokes. Each one failed on the old code. The other shop smokes now use the new screen ids.
- Parts 1 to 3: the `reroll` key action, the red refusal tone in `CursorButton`, and the team reroll in `G.Shops.reroll`.
- Parts 4 to 6: `js/ui/run-shop-kit.js` (506 lines, the plan said about 300), the new `js/ui/shop-ui.js`, and the close flag in `game.js`.
- Part 7: the `canonical:` lines, HUD-STYLE "TR Shop", ONBOARDING. Full smoke run: 337 of 337 passed. check.js passed.
- Not committed: the 3 look images in `tools/smokes/looks/move-shop/`. They wait for Jess to approve them.
- Later the same session: the shimmer clip and the move family badge layer are fixed, and #231 holds the bag slot item size. Jess approved the 3 look images, and the agent committed them.

## 2026-12-06 (Claude Code, home), #228 slice close
- Jess passed the feel test. Jess accepted the 5 build notes as they are.
- #232 (a new child of #126) holds the level-up Reroll button, which goes away at 0 rerolls.
- The doc-drift pass changed "TM Mart" to "TR Shop" in GDD.md and BALANCE.md. It added a #228 note to move-shop-plan.md, and it put the `reroll` action in FEATURES_GRAB.md.
- The agent deleted the 2 bug screenshots that 05c31cf8 fixed. The #231 screenshot stays.
- Stopped at: Jess merges into `feature/126-ui-work-2`. The next slice is #230, branched off `feature/126-ui-work-2`.

## 2026-12-06 (Claude Code, home), board tabs and the tooltip facts
- Jess merged #228 into `feature/126-ui-work-2` and closed it. #232 is linked under #126.
- Board: In Run - Active keeps one tab, "Current" (the roster top left layout). The agent deleted the 5 other tabs and their helpers in `mockups.js`.
- Board: Portraits and Modal keep only their Current tab. The face and dialog builders stay, because other pages use them.
- Board: the Tooltip page lists its build facts (pieces, colors, font, padding, width, parts, arrow, layer), as the Toast page does.
- HUD-STYLE.md stays as it is: it is retiring. The decisions and the code comments point at the "Current" tab.
- Next: #230.

## 2026-12-06 (Claude Code, home), #233 pause menu: board mockup approved
- Filed #233 (pause menu from the UI library; covers #227, maybe #100) and #234 (Team menu type chips under the corner).
- Decisions: full screen mockups are approved before code; the #233 mockup rulings (layout, CRT entry 50 ms apart and
  560 ms in total, the selected roster look, the End Run and Destroy Items dialogs, the board copy is approximate).
- Board: main.team.detail (each box a prop), pause.runInfoDetailed, pause.pokemonRunStats and mockups/pause.
- Checks: headless renders only. check.js and npm run format did not run (Jess skipped them at wrap up).
- Stopped at: the #233 build (done-condition, test and plan first).

## 2026-12-06 (Claude Code, home), #233 opened: done-condition, end-goal tests, build plan approved
- #233 holds the done-condition D1 to D14 and the end-goal tests. #236 filed (Run Review design, its own slice).
- End-goal tests written and red: pause/opening-steps.js (layout, CRT entry and exit), pause-inventory/store-tooltips.js
  (#227 tracker lines, no em-dash).
- Plan check: 1 blocker, 11 should-fix, all valid; plan revised. Rulings: decision 2026-12-06-233-build-plan-rulings.
- Stopped at: Jess approved the build plan. A new session builds it.

## 2026-12-06 (Claude Code, home), #233 built: the pause menu from the UI library
- Built P1 to P17: four columns, the CRT entry and exit, and `G.UI.ask` for End Run and Destroy Items. Also Q and E,
  the pockets, the tracker lines (#227), `pause.runInfoDetailed` and the Run Review layout.
- Both end-goal tests pass. The smokes changed in place. The agent removed the four in-ball End Run smokes (Q6).
- Fixed in the kit Pocket: the icon sat on the corner of the well. The run screen pockets change too.
- Checks: check.js and format passed. Full smokes: 332 of 333. The look image waits for Jess.
- #230: the `blocked` label changed to `ready`. The card moved to Accepted.
- Stopped at: the feel test by Jess, then the slice close.

## 2026-12-06 (Claude Code, home), #233 feel test fixes and slice close
- Entry 460 ms (140 ms CRT, 40 ms apart). The Team menu stats box (rows, foot, Hex toggle) holds the three-band hex
  at the Team hex size. Each band has a 35% fill. Selection ring outside the type rim. Chips under the bar corner, HP bar 272 px.
- New: the field ball (the open caught-in ball) marks the Pokemon on the field, on the pause roster and the run HUD
  roster (replaces the yellow field rim and `cursor.ring`). Box titles yellow. Board pages match.
- Rulings: decision 2026-12-06-233-feel-test-rulings. docs/PAUSE-MENU.md sections 1 to 5 and 7 now describe #233.
- Checks: check.js passed. The pause, pause-detail and HUD roster smokes passed. Jess approved the look image.
- Stopped at: Jess merges the branch into feature/126-ui-work-2.

## 2026-12-06 (Claude Code, home), #236 rescope and slice opening
- Jess kept Run Review as #233 built it. #236 now rebuilds the End Run and EV screens and adds the Bond panel
  (friendship and fatigue, before and after) to Run Review. #181 closed into #236. Decision
  2026-12-06-236-run-review-stays-end-run-screen-review.
- Opening: Jess agreed D1 to D8. F14 checks a fall, a crash and a quit. Fatigue shows as a whole percent.
- Board: `pause.pokemonBond`, `end.evCell`, `mockups/end-run`, `mockups/ev-screen`, the Run Review tab on `mockups/pause`.
- Stopped at: Jess picks the mockups and answers the "Bond" title question. No game code changed.

## 2026-12-07 (Claude Code, home), #236 mockup picks approved
- Jess approved all three mockups. Decision 2026-12-07-236-end-screen-mockup-picks.
- End Run: the Row layout, the title centered. A new intro: dim to black, title slam, then the CRT entry of the
  buttons. One random button fails 1 or 2 times first. No button has the focus at the start.
- EV screen: the Columns layout, an EV total bar to 510 under each face. The ring is gone.
- The Bond panel is now "Morale" (`pause.pokemonMorale`), all in Michroma. The After numbers use colors.
- Stopped at: the red end-goal tests. No game code changed.

## 2026-12-07 (Claude Code, home), #236 red tests and build plan approved
- Jess ruled the End Run keys: Left focuses Run Review, Right the second button, the first Enter only focuses. A key
  or click skips the intro. Back from Run Review shows End Run at once, Run Review focused. `SlantedButton` goes.
- Red tests: 6 smokes changed, 4 new (fall and crash F14, three looks). 23 of 30 fail at `G.EndRun.isFullyOpen`.
- Build plan Parts A to F approved after a plan check (11 findings, all taken). Issue #236 body says "Morale".
- Stopped at: the build. No game code changed.

## 2026-12-07 (Claude Code, home), #236 built and closed
- Built the plan Parts A to F: End Run (Neutral `button.glitch`, the intro and its skip, no focus at the start), the
  EV screen (the Columns look, `end.evCell` Bar), the Morale panel in Run Review (F14, #181). `SlantedButton` is gone.
- Deviation: the title slam is two animations (the flight, then the landing), because CSS has no variable in a
  keyframe percent. The crash Morale test skips each intro with a key to stay under 10 s.
- Tests: check.js passed. The touched smoke folders passed, and Jess approved the three look images and the feel test.
- Filed #237 (Morale panel tooltips that explain each change). Stopped at: Jess merges into feature/126-ui-work-2.

## 2026-12-07 (Claude Code, home), #126 library audit, #238 to #249 filed, #238 designs
- Audit of every screen against the UI library: docs/AI Outputs/Issue-126/126 - Library Audit.md.
- Jess ruled (decision 2026-12-07-126-library-audit-rulings): remove the old Pokedex, News and Support; the canvas HUD
  labels are in scope; the start screen and the starter choice are #126 children. Filed #238 to #249 (#249 deferred, the
  account half of the start screen). #212 gets the touch layout editor. Board: Accepted, #248 Blocked.
- Jess's order: #238+#232, #241+#242, #239+#240, #243+#244, then merge feature/126-ui-work-2 into main.
- #238: three designs on the board (tools/library/levelup-mockups.js, mockups/level-up), not committed. Stopped at
  Jess's pick. Sub-issue links for Jess: `for n in 238 239 240 241 242 243 244 245 246 247 248 249; do id=$(gh api
  repos/{owner}/{repo}/issues/$n --jq .id); gh api -X POST repos/{owner}/{repo}/issues/126/sub_issues -F sub_issue_id=$id; done`


## 2026-12-07 (Claude Code, home), #238 design calls and the icon list
- Jess ruled: the size of design C and the look of design A. Each Vitamin card takes the color of its stat.
- Wrote docs/AI Outputs/Issue-238/238 - Icon List.md: 20 card icons to make (the Type cards and Vitamin items have art).
- Open: one orange for Payload and Protein, because the Unified pool has no orange.
- Stopped at: Jess makes the icon mockups. No game code changed.

## 2026-12-07 (Claude Code, home), #238 card icons built
- Jess drew the primitives. `tools/make_upgrade_card_icons.py` makes the 20 icons from them (64 px, white).
- Jess picked the layout: the drawing at the bottom left, one badge size at the top right, a thin gap around the badge.
- The heart signs sit at the heart center. Pierce is `base-pierce-attempt-4`, and it does not touch the badge.
- All Damage Up is `damage-up.png` now (was `attack-up.png`). The vitamin art moved to `primitives/base-vitamin.png`.
- Stopped at: Jess makes the mockups. No game code changed.

## 2026-12-08 (Claude Code, home), #238 design final: colors, design D, the badge and the dither
- Jess ruled the card colors (decision 2026-12-08-238-level-up-card-colors). The board calls the Unified ramps "Base" (`color.baseRed.*` and so on). The game tokens do not change.
- Jess picked design D, the look of A at the size of C (decision 2026-12-08-238-level-up-design-d). The page mockups/level-up keeps only the Current tab.
- The icon tool centers each drawing and writes the badge to `upgrade-badge.png`. Pierce moves 0.04 of the icon side to the right.
- Pick a Vitamin uses a 2 px Bayer dither of its three stat colors (the middle 70% between two colors dithers).
- Stopped at: the slice opening for #238 (next session). No game code changed.

## 2026-12-08 (Claude Code, home), #238 slice opening
- The goal, the done-condition (8 items) and the end-goal test are in the #238 issue body.
- Jess decided: the co-op mode of the screen is deferred (#250). One smoke replaces `level-up/reroll-key-follows-binding.js`. The feel test is the visual check. #232 closes with #238.
- `G.LevelUp.offer` makes no new-move card, so the done-condition does not include one.
- Stopped at: the build plan for #238 (next session). No game code changed.

## 2026-12-08 (Claude Code, home), #238 and #232 built and closed
- New `js/ui/level-up-screen.js` (G.LevelUpScreen) draws design D from the library. The old level-up code left `js/ui/run-ui.js`. `RunShopHeader` and `RunShopButton` came out of `RunShopWindow`, and the shops look the same. New `chip.two` (TwoChip).
- Reroll stays at 0 rerolls, and a press shows "No rerolls left" (#232). Smoke `level-up/library-screen` replaces `reroll-key-follows-binding.js`.
- Feel test fixes: the card icons and the Vitamin sprites scale smoothly (no `pixelated`). The Vitamin sprites load when the screen opens.
- Jess ruled the reroll weights (6x) and the card text (decision 2026-12-08-238-level-up-reroll-and-card-text).
- Filed #251 (End Run close) and #252 (teal text and Cards Taken tooltips in the pause menu).
- Stopped at: Jess merges the branch into feature/126-ui-work-2. The board page text still shows "Works on:" (a board copy).

## 2026-12-08 (Claude Code, home), #241 and #242 built and closed
- Removed: the old Pokedex screen, the News and Support screens, their title buttons, the Settings "Patch Notes" row, `js/data/funding.js` and the End Run Ko-fi ask. Five JS files, about 300 lines of CSS and 22 lang-en.js keys went with them.
- Jess ruled: `js/data/changelog.js` stays (the build stamp reads it). `funding.js` goes.
- Test: `boot/boots-on-file.js` checks that the removed items are not in the page (red before, green after). `tooltips/pokedex-tooltips.js` is removed, because its only target was the old screen.
- Feel test fix: the Friends and Leaderboard toast (`needOnline` in `js/ui/social-ui.js`) is in English.
- Filed #253 (the dead chip CSS). Stopped at: Jess merges the branch into feature/126-ui-work-2. The next slice is #239 + #240.

## 2026-12-08 (Claude Code, home), #239 + #240 opened, #254 filed
- Jess merged #241 + #242 into feature/126-ui-work-2. The slice #239 + #240 is open on feature/239-240-settings-goals-library.
- Jess decided: mockups first, one slice, the Account tab stays as it is, the Profile favorites stay (decision 2026-12-08-239-240-slice-opening).
- A review of the Missions tab found old goals, a real-world clock from `js/net/ranking.js`, no mission for the newer systems, and Spanish text. Jess put a missions rework in the slice: #254 holds 6 open questions.
- Stopped at: the #254 answers and the board mockups. No game code changed.

## 2026-12-08 (Claude Code, home), #239 + #240 designs picked, plan approved, tests red
- Board mockups: Settings (layout A) and Missions and Achievements (missions as rows, achievements as a grid). New board drafts: slider.track, toggle.button, tab.rail. The tab piece is 240 px wide.
- Jess decided: decisions 2026-12-08-239-settings-design and 2026-12-08-240-goals-design. The Profile tab goes (filed #255, deferred). The Touch rows hide until #212. The user pill click does nothing. The mission and achievement texts become English.
- The build plan is approved. Five new smokes (`settings/`, `goals/`) and the changed `tooltips/delay-slider.js` fail on the current code.
- Process: plan-checker does not run on a UI-only plan (Jess). Stopped at: the build, in a new session.

## 2026-12-08 (Claude Code, home), #239 + #240 built and closed
- Built the plan, Parts A to E (commit 5d91568f). New pieces: slider.track, toggle.button, tab.rail, field.cycler. `G.MenuWindowKit.TabbedWindow` draws both windows. The Profile tab and the user pill click are gone. The mission and achievement text is English, and 105 lang-en.js entries are gone.
- Changes from the plan: the smokes open the Main Menu first, because the sign-in name field takes the keys 50 ms after boot. `gyms-only-harness.js` no longer draws the goals screen in its stub DOM. The kit got `sidewaysOf`. The styles are in `css/bw-shop.css`. The category ids are English (`collection`, `survival`, `combat`, `other`).
- Feel test fixes: the medal canvas stretched to 110 px, the card text left the card, 32 px before the scroll bar, and a smaller gap before the hint box. Jess passed the feel test.
- Watch: `run-review/run-review-look` failed one time in the full run and passed alone (load). `[data-rebind]` in `G.Lib.MenuCursor.refusalId` has no user now.

## 2026-12-08 (Claude Code, home), #243 + #244 slice opening and tests
- Opened #243 + #244 on feature/243-244-bond-pink-hud-tokens. The bond pink and the wayfinder colors exist as tokens.
- Decision 2026-12-08-244-camera-test-layer-line: if an item moves with the camera, the world renderer draws it. If not, the Preact overlay draws it.
- Jess: #243 changes only the bond parts. The rescue arrow uses the Grass ramp. No mockup. Silver waits for #216.
- Filed #256 (PixiJS for the in-run world, deferred) and #257 (the screen-fixed canvas parts to the overlay).
- Tests are red: `pause-detail/bond-pink-token` and `hud/wayfinders/tokens`. check.js passed. Next: the build plan.

## 2026-12-08 (Claude Code, home), #243 + #244 built and closed
- Built the plan (commit aa7609da). The 6 bond files read `color.pink.base` and `color.pink.light`. `G.HUD.WAYFINDER_STYLE` holds the wayfinder colors and the label font from `G.Tokens`. The rescue arrow uses the Grass ramp.
- Q1: the two bond strings in `js/game.js` `offerBond` are English, and 2 lang-en.js entries are gone. The board row for the rescue arrow points at the Grass ramp.
- The wayfinder smoke had a wrong path to hud.js (one level short). The fix is in the build commit. Smokes: 57 of 57 in pause-detail and hud, and the dense wave frame rate passed on the GPU.
- Jess passed the feel test. Filed #258 (shop type icons too big for their wells) and #259 (the pause roster keeps the old team after a Main Menu team change).
- Jess links #258 to #126: `gh api -X POST repos/Jess-Rivera/pokesurvivor_fork/issues/126/sub_issues -F sub_issue_id=6883682306`. #259 is a state bug, not library work, so it has no parent (Jess agreed).

## 2026-12-08 (Claude Code, home), #258 fixed
- The cause: `TypeWell` stretched the 64 px glyph art to 100% of its well. Flying, Grass, Fairy, Poison and Ground went into the 2 px ring or past it. The bug started in #228.
- `TypeWell` now insets the glyph by the share of the HUD slot (2 of 32 px each side). The fix also covers the forget popup and the level-up Type cards (commit 401d4cf6).
- `move-trainer-look` checks the glyph size and center. Jess approved the new `move-trainer-look` and `forget-move-look` images. `tr-shop-look` failed one time in the group run (the shimmer) and passed alone.
- Jess: #222 is next, before the main merge, because it is the last old screen in a run. #222 opens with one decision: the board design (one popup and a confirm) or a reskin of the two steps.

## 2026-12-09 (Claude Code, home), #222 opening
- Drift fix: TODO.md and STATE.md no longer name the closed #239 to #244 and #258 (commit 0167f379).
- Jess picked the board design for #222, in the Move Trainer's two steps. The rulings are in decision 2026-12-09-222-bond-pick-slice-opening.
- Another row changes the Pokemon, and nothing is final until Bond. Back goes one step at a time. Step 1 shows empty dimmed slots and no card.
- Jess removed the rule that a bond must be spent at once. A bond can wait. The way back (pause menu button, HUD key, or both) is open.
- The refusal reasons and their text get a rework in #222 (open).
- Board: `tools/library/bond-draft.js` has a new tab "Step 1: A or B". Jess picked A.

## 2026-12-09 (Claude Code, home), #222 built and closed
- The bond screen is library pieces in two steps (`js/ui/bond-ui.js`). It opens by itself after a gym win only. `B` and the pause menu bond well open it at other times.
- Nine refusal toasts, and a toast when a new move lets a Pokemon bond. The bond icon is Jess's `assets/icons/bond/bond.png`.
- Feel test: the arrows and the A and D keys now work in the bond screen, the pause roster and each `G.UI.ask` popup. The other two-step menus are #260.
- New options: `nextItem` of the menu cursor, and `opensOnCancel` of `G.UI.ask`. Co-op is #261 (deferred).
- Checks: 349 of 349 smokes passed, and check.js passed. Six of the smokes are new, in `tools/smokes/bond/`.

## 2026-12-09 (Claude Code, home), map design talk (#130)
- Before the merge: check.js passed, 349 of 349 smokes passed, and the built index.html got to the starter choice with no errors. Jess merged `feature/126-ui-work-2` into main.
- Jess moved from UI to game function, then to maps. The branch is `explore/130-test-maps`. No code changed.
- New direction: less horde survivor, more Diablo in the maps, with gym duels and Path of Exile style legendaries. Details: `docs/AI Outputs/Issue-130/130 - Game Direction and Maps.md`.
- Jess ruled on separate rooms with camera pans, a static Room 1, Pokemon as keys, and no arrow to the gym. The art is Grass Land 2.0.
- Stopped at: Jess thinks about the heightmap work in `tools/out`.

## 2026-12-11 (Quick, work), map talk 3 (#130): the room graph lab
- New in tools/: `map-graph.js` (a seeded generator: a chain of N nodes, then branches that rejoin or end) and `map-graph.html` (Cytoscape, an arc layout on a straight optimal path). Jess ran format and check.js before the lab commit. No js/ change.
- Decided (Jess): N includes Start and Gym. A crossing is a minimap mark only. A switch "Must have 0 crossings" for each map, off by default. Decision 2026-12-11-130-room-graph-grammar.
- Found: 37% of the test maps are not planar. At N 30, all branch links are shortcuts and the shortest route is about 9 nodes. Jess drew 4 seeds by hand at the minimum number of crossings, and the page did not.
- Decided (Jess): drop the chain generator for a graph grammar, with our own engine in `tools/map-graph.js` and the Kiberon editor for rule sketches. Kiberon is MIT (2026 Kiberon Labs) and ES modules only.
- Talk 2 (2026-12-10, Quick) had no wrap-up. Its record is in the #130 talk file.
- Stopped at: the grammar rule set. The #130 talk file is at 39.6 KB, so talk 4 gets a new file.

## 2026-12-11 (Quick, work), map talk 4 (#130): the Kiberon walkthrough
- Jess stopped the grill of the grammar rule set, because the topic is new to him. He learns the Kiberon editor and builds a base map one rule at a time. Record: `docs/AI Outputs/Issue-130/130 - Talk 4 Kiberon Walkthrough.md`.
- Built in the editor: the start graph Start to Tip, then Extend (Max apps 6), Seal (1) and Bypass (5), strategy `priority`. The spine works: Start, 6 Path nodes, Gym.
- Found: an axiom drawn as a rule (empty LHS) never fires. Seal fired before Extend. A Bypass RHS without mapped Path nodes deletes them and breaks the map.
- Jess leans to a shared base rule set plus 1 or more signature rules for each gym map. The clues stay separate. Not a ruling.
- No js/ or tools/ change. check.js not run (docs only).
- Stopped at: the Bypass fix is not tested.

## 2026-12-19 (Quick, work), map talk 5 (#130): room content
- Morning (no entry then): Jess dropped the graph grammar (decision 2026-12-19-130-drop-graph-grammar). The grammar parts of talk 3 moved to `130 - Scrapped Ideas.md`.
- Afternoon: Jess sketched the room content in his own tool, outside this repo. Each room starts as a wild Pokemon encounter. The story gives each route a role table, and each role has its own kind table. A room can hold more than one role.
- Decided (Jess, in chat): the model above, no Gym Leader or Legendary in the boss kinds, and difficulty changes counts and tiers. The ruling file waits for his OK.
- No js/ or tools/ change. check.js not run (docs only). The oldest DEVLOG entries moved to docs/DEVLOG-archive.md.
- Stopped at: the open room content items in STATE.md.

## 2026-12-26 (Quick, work), map talk 6 (#130): room cards and ECS
- Jess brought back his Poisson disc plus height method. Then he proposed room cards: the player and the Gym Leader build a grid map in a card stage after each room. Record: `docs/AI Outputs/Issue-130/130 - Room Cards.md`.
- Settled in chat: the card stage and piles, the gym card, the board (no edge, pockets), 3x3 footprints, respawn, modifier tags and Spawn Level points.
- Decided: room cards need a full ECS rewrite, a Vite dev server for development, and bitECS as the lean. The rulings stay in the talk file until a method wins.
- No js/ or tools/ change. check.js not run (docs only). explore/130-test-maps merged to main.
- Stopped at: the choice between the two map methods.

## 2026-12-26 (Quick, work), repo restructure talk (#262)
- Changed: a research report and two working lists (`naming-rules.md`, `folder-structure.md`) in `docs/AI Outputs/Repo-Structure/`. Filed #262 and opened `chore/262-repo-restructure`. Tag `cloud-phase-reference` marks the last commit that has the cloud code.
- Decided (Jess): lowercase kebab names except the 11 ALL CAPS root files, and `docs/` by kind and area. Also a generated DECISIONS index, a self-contained UI library and a hosted build only (#216 closes). Decisions 2026-12-26-262-repo-restructure-rules and 2026-12-26-216-hosted-build-only.
- Decided: the current tests and the loose tools/ scripts stay put until the ECS branch.
- No js/ or tools/ change. check.js not run (docs only).
- Stopped at: the decision that replaces the HUD-STYLE retirement rule, then the two code plans.

## 2026-12-26 (Quick, work), HUD-STYLE and UI-PALETTES prep (#262)
- Changed: `tools/library/doc-colours.js` is hand-kept now, with the 200 UI-PALETTES entries only. The board code did not change. `folder-structure.md` records Jess's answers. Decision 2026-11-30-126-hud-style-retires-slice-by-slice has a "Superseded in part" line.
- Decided (Jess): no new decision file, because decision 2026-12-26-262-repo-restructure-rules already rules the delete. A rule that the library does not hold goes with the file. The Psychic rim item becomes a `tokens.js` note. The other `[Open]` items go. Comment references get deleted. The board stays as it is.
- Dropped: the "colours" to "colors" rename in the library (75 files, game code too). Jess said never mind.
- tools/ changed (one data file). check.js: Jess runs it.
- Stopped at: the 3 HUD-STYLE items in STATE.md, then the two code plans.

## 2026-12-27 (Claude Code, home), style docs deleted, cloud removal steps 1 and 2 (#262)
- Changed: deleted HUD-STYLE.md, UI-PALETTES.md, `library_doc_colours.js` and `type_colors.js`. The mission date ids moved from `ranking.js` to `progress.js`. The co-op branches left 19 game files. Two new smoke tests cover local accounts and the online menu rows.
- Decided (Jess): the Friends and Leaderboard rows keep their toast. The cloud half of `db.js` goes. The privacy text says that all saves are stored locally. The guard allows `git mv` without the force flag.
- Broke: two harnesses after step 2 (a stray comma, a check of the removed revive time). Both are fixed. js/, css/, dev.html and tools/ changed. check.js passed. The smokes passed 349 of 351, and the other two passed alone.
- Stopped at: the data folder move and cloud step 3, not started.

## 2026-12-27 later (Claude Code, home), data folder move and cloud removal steps 3 to 6 (#262)
- Changed: the move data went to `tools/move-data/`, and 12 unused files are gone. The online screens, the cloud half of `db.js`, `js/net/`, the Firebase config and 4 cloud docs are gone. The unused translations went with them.
- Decided: no new ruling. Prettier and ESLint skip `tools/move-data/`, as they skipped `docs/`.
- Checked: a save from the old code loads the same way in the old code and in the new code. js/, css/, dev.html and tools/ changed. check.js passed after each step. `index.html` is built again and boots.
- Broke: nothing stayed broken. The full smoke suite after step 5 passed 349 of 351. `level-up/library-screen` and `move-shop/tr-shop-look` passed alone.
- Stopped at: the other file moves of `folder-structure.md`, not started.

## 2026-12-27 later (Claude Code, home): #262 doc deletes and doc moves
- Changed: the retired docs, old plans, proposals, log archives and the dashboard tool are gone. 33 docs moved to
  their kind and area folders. `js/` changed in comments and in two validator messages only.
- Decided: Jess chose to delete the parked plans too (host model slice 12, item batch 1 steps 4 to 6, region type
  maps, the tactics files). The issues hold what stays, and the next version of the game will likely drop the rest.
- Deleted with no copy in git: `api_learnset_dataset.json`, 15 ignored files in `docs/proposals/` and 3 snapshots.
- Broke: nothing. `node tools/check.js` passed after the path fixes. No smoke ran.
- Stopped at: the rename of `docs/AI Outputs/`. STATE.md lists the five steps that are left.

## 2026-12-27 later (Claude Code, home): #262 steps 1 to 3
- Changed: 183 files moved to `docs/issue-files/` with kebab names. GDD, GLOSSARY and BALANCE became area files in
  `docs/specs/`. `tools/decisions-index.js` now writes `DECISIONS.md`. The upgrade, coin and shiny specs match the game.
- Decided (Jess): the gacha sections go. The restructure notes do not quote the old folder name.
- Broke: a script moved the end quote of 50 `canonical:` fields to the next line. The repair came before the commit.
- `js/` changed in comments only. `node tools/check.js` passed. No smoke ran.
- Stopped at: the kebab names in `tools/`. Two questions for Jess are in STATE.md.

## 2026-12-27 close (Claude Code, home): #262 complete
- Changed: 22 scripts and the Move Review launcher in `tools/` have kebab names. The Shop lines in `item-rules.md` match the code.
- Changed: the old paths are gone from the live docs, the UI library board, and issues #111, #29 and #38.
- Decided (Jess): the old-name search skips `docs/issue-files/`. The new areas for old decisions can wait.
- Broke: nothing. `node tools/check.js` passed. Jess ran `dev.html` and `tools/library.html`, and both are good.
- Stopped at: the merge into `main`. Next is the map method of #130.

## 2026-12-27 evening (Claude Code, home): #130 talk 7, room cards selected
- Decided (Jess): room cards make the map (decision 2026-12-27-130-room-cards-are-the-map-method). New rooms lock until the last wave.
- Decided (Jess): a run lasts many sessions. The modes are `Adventure!`, `Catch Em All` (default) and `Be the Very Best`.
- Changed: docs only. #263 is filed, and its plan is written.
- Broke: nothing. No check ran, because no code changed.
- Stopped at: the approval of the #263 plan.

## 2026-12-27 night (Claude Code, home): #263 card stage test page
- Changed: built `tools/card-stage.html`, `tools/card-stage.js` and `tools/card-stage-auto.js`. The game did not change.
- Result: Jess played three maps. The median card stage after the first map was 7.9 s, and 5,000 automatic maps had 0 stuck maps.
- Decided (Jess): decision 2026-12-27-263-card-stage-test-rulings.
- Broke: nothing. Finding: leader rooms give no reason to go in, and the leader is not a threat.
- Stopped at: a design talk on grid bonuses and better cards.

## 2026-12-27 late (Claude Code, home): #130 talk 8, the board and the Gym call
- Decided (Jess): decision 2026-12-27-130-board-and-gym-call. Cards go anywhere and come back, and each side can call the Gym.
- Changed: docs only. The new rules are in `130-board-and-gym-call.md`. #263 is closed.
- Broke: nothing. No check ran, because no code changed.
- Decided (Jess): the height levels and the spill rules, in the same file.
- Stopped at: cell bonuses, then the real cards.

## 2026-12-27 night (Claude Code, home): #130 talk 9, cell bonuses
- Changed: `130-board-and-gym-call.md` has the rules of the cell bonuses. Decision 2026-12-27-130-board-and-gym-call has a corrected placement line.
- Decided (Jess): a card goes next to any room that connects to Start, and only an `island` card goes on any empty cell. A bonus has two independent halves and fires one time.
- Decided (Jess): Start and the height map are random, and each leader has height weights. The last empty cell becomes the Gym.
- Broke: nothing. No code changed.
- Stopped: at the points talk, with 4 open questions.

## 2026-12-27 late night (Claude Code, home): #130 talk 10, points, cell bonuses and cards
- Changed: new files `130-cell-bonuses.md` and `130-card-design.md`. `130-board-and-gym-call.md` points to them. CLAUDE.md says that Jess decides when the agent writes.
- Decided (Jess): decision 2026-12-27-130-card-design-restart (four card types, Class cards, the timer and the gauge). The points rulings are in 2026-12-27-130-board-and-gym-call.
- Broke: nothing. No code changed.
- Stopped: at the open list of `130-card-design.md`.

## 2026-12-27 (Claude Code, home): #130 talk 11, the card stage
- Changed: `130-card-design.md` has the new rules of the timer, the card stage and the Gym call. `130-board-and-gym-call.md` points to them.
- Decided (Jess): decision 2026-12-27-130-card-stage-turns-and-passes. Turns and passes replace the gauge, and a map has 3 card stages at most.
- Broke: nothing. No code changed.
- Decided (Jess): decision 2026-12-27-130-rarities-and-canon-leader-levels. New file `130-levels-and-xp.md` has the level targets and the XP estimate.
- Decided (Jess): decision 2026-12-27-130-card-pools-by-rarity.
- Decided (Jess): decisions 2026-12-27-130-a-run-has-one-loop and 2026-12-27-130-brock-deck-and-map.
- Stopped: at the new Class card of Brock (Rocky Road or Sturdy).

## 2026-12-28 (Claude Code, home): #130 talk 12, five leaders
- Changed: new files for the decks and maps of Misty, Lt. Surge, Erika and Koga. `130-brock-deck.md` has the Class card of Brock. `130-card-design.md` has the base deck and the rules for card text. `130-board-and-gym-call.md` has the movement between heights.
- Decided (Jess): the nine decision files that start with 2026-12-28-130.
- Broke: nothing. No code changed.
- Stopped: before Sabrina. Blaine and Giovanni follow.

## 2026-12-28 (Claude Code, home): #130 talk 13, Sabrina and Blaine
- Changed: new file `130-sabrina-deck.md` has the Class card, the board of portals, the deck and the open questions. New file `130-blaine-deck.md` has the Class card, the volcano map and the start of the deck.
- Decided (Jess): decisions 2026-12-28-130-sabrina-card-and-warp-map, 2026-12-28-130-sabrina-deck-and-portal-board and 2026-12-28-130-blaine-card-and-volcano-map.
- Broke: nothing. No code changed.
- Stopped: at the lava questions of Blaine. His deck has 26 of 40 cards.

## 2026-12-28 (Claude Code, home): #130 talk 14, the decks of Blaine, Giovanni and Brock
- Changed: `130-blaine-deck.md` and the new `130-giovanni-deck.md` hold full decks of 40 cards. `130-brock-deck.md` has a new deck that replaces the first draft. No game code changed.
- Decided: decisions 2026-12-28-130-blaine-deck-lava-and-laboratory, 2026-12-28-130-giovanni-silver-tipped-and-rocket-hideout and 2026-12-28-130-brock-wall-and-caretaker-deck. The TM card of Blaine is Overheat.
- Broke: nothing.
- Stopped at: all 8 leaders have a first deck. A pool for the centers of leader rooms is next.

## 2026-12-28 (Claude Code, home): #130 talk 15, the first card collection of the player
- Changed: new file `130-player-deck.md` has the baseline, the theme cards and the region cards of Kanto. No game code changed.
- Decided (Jess): decisions 2026-12-28-130-starting-collection-of-the-player and 2026-12-28-130-gym-distance-and-islands-from-move. The second one comes from a paper test of a card stage against Brock. Decision 2026-12-28-130-energy-from-cleared-rooms adds energy, and 2026-12-28-130-map-flow-timer-level-and-patience replaces the points. Decision 2026-12-28-130-energy-of-extra-plays-chains-and-cancels completes the energy rules.
- Broke: nothing.
- Decided (Jess): decision 2026-12-28-130-exploration-done-no-prototype. #130 is closed. Filed #264 (build), #265 (tuning), #266 (later regions) and #267 (terminology). #268 (ECS rewrite) is the parent of #175 and #264.
- Stopped at: a new branch, `docs/268-map-card-spec`. The spec `docs/specs/world/map-cards.md` is next.

## 2026-12-28 talk 16 (Claude Code, home): #268 map-card spec, #267 terms, #175 aim rules
- Changed: wrote `docs/specs/world/map-cards.md`, `docs/specs/world/glossary.md` and `docs/specs/moves/attack-controls.md`. The talk files of #130 point to the spec. #267 is closed. The bodies of #264, #268 and #175 are new.
- Decided: three decision files. Rooms link in 8 directions with 4 links at most, and the Gym has a ban distance of 2 or 3. The terms are final. Manual aim is a part of the ECS build.
- Found: in a simulation, 74% of the maps of Koga had no cell for the Gym next to a room after 8 rooms. Thus empty rooms connect the Gym.
- No `js/` or `tools/` change, so check.js did not run.
- Stopped at: the ECS choices, step 2 of #268.

## 2026-12-28 talk 17 (Claude Code, home): #268 the ECS choices
- Changed: wrote `docs/specs/engine/ecs-architecture.md`. `test-first.md`, CLAUDE.md and the talk file of #130 now agree with it. The body of #268 is new.
- Decided: five decision files. The stack, a sim that runs without the render, 12 systems at 60 steps, the folder `pokehades/` with a frozen old game, and the minimum tests.
- Found: in a test, bitECS 0.4.0 used the ID of a removed entity again immediately, and the new entity kept the old values. The tsconfig in the research file of Jess checks nothing for array reads, because `strict` is off.
- The rewrite absorbed 21 issues, and 12 UI slices move to the new game. #191, #196 and #199 stay open for the copy to the new game, and #111 waits for #268.
- Known test problems of the old game: 30 calls of `G.DB.commit` in `js/` still pass an argument that does nothing. `run-review/run-review-look`, `move-shop/tr-shop-look` and `level-up/library-screen` can fail in a group run and pass alone.
- No `js/` or `tools/` change, so check.js did not run.
- Stopped at: the slice opening of the playable room, step 3 of #268.

## 2026-12-28 talk 18 (Claude Code, home): #269 the first step of pokehades
- Changed: `pokehades/` has a page, the TypeScript config and `src/main.ts`, which fills the window with a PixiJS canvas. `npm run check` now covers only `pokehades/`, and the options `--tools`, `--alltools` and `--old-game` add the rest.
- Decided: decision 2026-12-28-269-map-first-in-small-batches. #14, #44, #46 and #48 closed as absorbed, and #247, #248 and #253 closed as not necessary. 12 UI slices wait for the new game.
- Broke: a test of the agent left a dev server on port 5173, and the agent first said that it was not the cause. npm removed the `--port` option from the command.
- Checks: all modes of check.js passed, with the 72 old-game harnesses. Jess did the review of the first batch.
- Stopped at: the plan for step 2, the checkerboard floor.
