# DEVLOG

Log of each working session. Append new entries at the END (the file is no longer reverse-chronological).
Keep each entry to about 6 lines: what changed, what was decided, what broke, where we stopped. Details go in DECISIONS or the harness.
Older entries were rotated to docs/DEVLOG-archive.md (latest rotation 2026-12-05). Rotate again when this file passes about 40 KB.

---

## 2026-11-29 (Claude Code, home), #141 closed: Part D signed off
- Jess signed off Dragon Cheer, Taunt and Mimic in chat (official sign-off; the page's Sign off clicks had not saved).
  Recorded straight in the batch file (status signed-off, inPools true) and batchReviewed in move-intent-scenarios.json.
- All 8 evolution moves are now in the learnsets (tools/export_learnsets.js rebake: 966 species, 186 moves).
- Checks: check.js passed, smoke-move-review passed, move_report shows 0 routed moves needing a batch review.
- Next: #140 (Link Cable, Shed Shell, evolution items), then #139 8b.

## 2026-11-29 (Claude Code, home), Move Review label fix, #140 opening and plan
- Move Review: sign-offs saved but the list kept saying "MOVE-INTENT entry"; the label now shows the review state first.
  smoke-move-review checks it on a move with an entry (red before the fix, green after).
- #140 opened: goal, done, test on the issue. Rulings: Pokemon Box Link replaces the Link Cable; 39 items sold (the spec
  list plus Pots, Teacups, Peat Block, Metal Alloy, Scrolls, all Sweets); mail sprites stand in for the 10 with none;
  Team Items tab, own block, counts on owned squares, 100k placeholder, all used up. #176 filed (pre-run held items).
- Tests written first (red): evo-items-harness (skipped in check.js until built), smoke-ui #140 checks. Grid sheet
  assets/items/pokesprite-inventory-grid.png. Stopped at: Jess's OK on the build plan; a new session builds.

## 2026-11-29 (Claude Code, home), #140 built
- Jess OK'd the build plan. Built A to E: mail cells in the sprite index; G.EvoItems (39 items, 100k placeholder, buy,
  count, clean) in js/systems/evo-items.js; save.evoItems on new and migrated saves; the Team Items tab's Evolution Items
  block with counts on the owned squares; a changelog line. VerticalCard and ItemCard gained an optional className.
- Tests: evo-items-harness green (KNOWN_STALE entry removed); smoke-ui #140 checks green after two test fixes (guest
  saves never reach localStorage; the evo bag is emptied before the older team item checks). smoke-ui stays at its 15 old fails.
- Stopped at: Jess's feel test of the Team Items tab; "Unremarkable Teacup" overlaps its card text.

## 2026-11-29 (Claude Code, home), #140 closed, two UI fixes
- Jess feel-tested the Team Items tab; #140 closed. Two fixes, each with a check written red first:
  a card name that wraps (Unremarkable Teacup) now pushes its description down (VerticalCard puts name and description
  in one column; smoke-ui check), and a selected uncaught species keeps its silhouette in the Team menu Pokedex tab
  (RoundPortrait gains a silhouette flag apart from its state; smoke-team-menu-keys check). Changelog fix lines added.
- Checks: check.js passed; smoke-ui at its 15 old fails (baseline run confirmed); smoke-team-menu-keys and
  smoke-upgrade-popup green. Stopped at: #139 8b, to open in a new session.

## 2026-11-29 (Claude Code, home), triage pass
- Triaged all 18 needs-triage issues on GitHub (no code). Ready, on Accepted: #100 #105 #158 #166 #170 #174 #175.
  Blocked, each with a comment naming the decision or issue it waits on: #74 #75 #93 #99 #101 #102 #107 #156 #165
  #171 #176. Label fixes: #156 got type feature, #175 kept only area:moves.
- Stopped at: #139 8b, still the next slice to open.

## 2026-11-29 (Claude Code, home), #139 8b opened, ruled and planned
- Opening (goal, done, test E1 to E12) agreed and posted on #139. Rulings D1 to D8 plus build 1a and 2b in decision
  2026-11-29-139-8b-evolve-rulings: every #140 item line in, greyed Evolve with a tooltip, an up arrow ready mark and a
  toast, confirm then an evolve sequence, a branch popup, Wurmple by uid, Nincada waits for #142, the ten regional-form
  lines have no route (spec section 1 fixed; section 6 gains the Evolve button block).
- Tests written first, red: docs/proposals/evolve-harness.js (KNOWN_STALE in check.js) and tools/smoke-evolve.js.
- Build plan approved. Stopped at: the build, for a fresh session.

## 2026-11-29 (Claude Code, home), #139 8b Evolve built
- Built parts A to E: tools/evolutions_data.js writes js/data/evolutions.js (423 species); G.Evolution (branches,
  isReady, evolve) in js/systems/evolution.js; G.Copies.setSpecies, G.EvoItems.spend; js/ui/menu-team-evolve.js (button
  and tooltip, green up arrow mark, branch popup, confirm, 2.5 s sequence); ready note on Level Up, candy and Shop toasts.
- Data rule refined: evolved-regional and region-only rows dropped (Cubone kept its level 28), Feebas keeps the Prism
  Scale trade (D1 b). Tests fixed where they were wrong (stats.js load, Hitmontop's 0, the smoke's XL candy). Both green.
- Stopped at: Jess's feel test of 8b; then friendship grilling and 8c.

## 2026-11-29 (Claude Code, home, late), 8b signed off; D9 abilities on evolve; #170 closed
- Jess feel-tested #139 8b: passes.
- D9 (decision 2026-11-29-139-8b-evolve-rulings): the ability slot survives evolving, as in mainline (checked against
  Bulbapedia, pasted by Jess). A stage without the slot shows slot 1, not marked hidden; a later stage shows it again.
  Built in G.Copies (shownAbilitySlot); evolve-harness D9 written first. Spec section 6 gains the rule. No repair.
- #170 closed: smoke-pause-menu runs to the end (null-safe ask read, raised base stats, toast rim read from tokens).
- DEVLOG rotated (2026-11-16 to 2026-11-21 to the archive). Stopped at: the friendship grilling, a new session.

## 2026-11-29 (home, Claude Code, night): #139 8c slice opening agreed
- Changed: wrote the 8c opening doc, decisions 2026-11-29-139-8c-opening-rulings and 2026-11-29-139-8c-feat-lines,
  spec section 6 (in-run feats, Alcremie 5 s, the #141 move line fixed), BALANCE (prices, feat numbers). Filed #178.
- Decided: time lines wait for #101; in-run flags and one ready popup join 8c; bag menu with an Items Bag; run-end
  screen shows the change; a black down arrow marks exhausted copies everywhere; one adapted rule per feat line.
- Broke: nothing. No game code touched. #178 still needs linking as a sub-issue of #128 (hook blocks gh api writes).
- Stopped at: the 8c build plan, next session.

## 2026-11-30 (home, Claude Code): #139 8c part 1 built (friendship and fatigue)
- Changed: G.Friendship (js/systems/friendship.js) settles friendship and fatigue at every solo run end, off-team copies
  recover; copies save w (fatigue) and q (caught-in ball: the throw's, Poke Ball for starters and Lost); evolutions.js
  regenerated with friendship thresholds; Evolve tooltip names the points to go; G.Debug.friendship for feel-tests.
- Tests: friendship-harness F1 to F6, F10, F11; evolve-harness F8; friendship-mutate 32/32; keep-sell check 12 updated.
- Decided: clamping lives only in the G.Copies setters (mutation run showed the duplicates were dead weight).
- Broke: nothing; check.js passes, four smokes pass, Jess feel-tested. Stopped at: the part 2 plan.

## 2026-11-30 (home, Claude Code): #139 8c part 2 built (fatigue items, Bag menu, Items Bag)
- Changed: G.FatigueItems (Moomoo Milk, Lava Cookie, Old Gateau; save.fatigueItems); the Bag button opens EXP Bag or
  Items Bag (menu-team-bag.js, two pockets on one input engine); the Items Bag is an inventory of fatigue and evolution
  items; an evolution item dropped on a Pokemon runs its Evolve (pressWithItem); Shop Fatigue Items heading; token
  color.rim.pocketItems replaces the Shop's hard-coded Items pocket rim.
- Decided (Jess): inventory bag, Shift takes 10 like candy, Items pocket rim, own Shop heading, evolution items usable.
- Tests: friendship-harness F7, friendship-mutate 48/48, smoke-evolve bag block. Broke: nothing; check.js passes.
- Feel-test: all good but the empty Items Bag's line clipped when wrapped (a row's line height); fixed.
  Rulings filed: decision 2026-11-30-139-8c-items-bag-rulings. Stopped at: the part 3 plan (bars, arrow, F9).

## 2026-11-30 (home, Claude Code): #139 8c part 3 built (hearts, fatigue bar, exhausted arrow)
- Changed: from the team-menu-v2 mockup, friendship as 8 binary hearts and the fatigue bar (new token color.statusSleep)
  with an 80% tick, both with tooltips; G.Friendship.isExhausted / copyIsExhausted; the round portrait's `exhausted`
  option puts the down arrow on every copy portrait (Team menu, Upgrade popup, TMs shop, HUD, pause menu); Bag reads Bags.
- Decided (Jess): binary hearts replace F9's threshold tick; shared tooltip look; Items Bag grid split to #179.
- Tests: friendship-harness F9, friendship-mutate 50/50, smoke-evolve and smoke-pause-menu blocks. Broke: nothing.
- Feel-test fixes: hearts red dark with an ink stroke spanning the deep end, marks shrunk to the corner, bottom deep end
  holds Moves and Evolve, fatigue bar bordered. Rulings: decision 2026-11-30-139-8c-part-3-display-rulings.
  Stopped at: part 3 feel test of the fixes, then the part 4 plan (F12, F13).

## 2026-11-30 (home), #139 8c part 4 built; part 5 split out
- Changed: G.EvoFlags (js/systems/evo-flags.js) tracks move, party and four feat flags in a run, saved on the copy (`z`);
  the generator emits `needs`; Inkay is OOR 30 alone; one ready toast per copy after a run. evolve-harness F12 F13,
  friendship-mutate 61/61, smoke-evolve part 4 block, check.js all pass. Filed #180 and #181 under #126.
- Decided: a quit keeps flags; the bench counts; Alcremie stubbed; toasts not a popup, after the catch toast; F14 to
  #181 (decisions 2026-11-30-139-8c-part-4-rulings, -part-5-split).
- Stopped at: Jess feel-tested part 4 and closed #139 and #161. Next: the #142 slice opening.

## 2026-11-30 (home), merge to main; #166 run telemetry built
- Merged feature/138-146 to main (Jess); #142, #143, #177, #178 dropped back to a later evolution branch. New branch
  feature/166-run-telemetry. Slice opened, plan written, checked by a trial plan-checker (18 findings, all real; #182
  builds the agent), revised, built: the run trace listens on G.SimBus under ?dev (light 10 s, heavy 60 s, ~22 event
  kinds, gym rows for both sides, end reason, payout); tools/telemetry-dashboard.js writes out/telemetry/dashboard.html;
  run-pace-summary.js retired; out/ no longer ignored. smoke-run-trace (3 runs, every event) passes; check.js passes.
- Open: #166 closes after Jess saves two real runs and we read the dashboard. A faint by a leader's move or a DoT tick has no attacker.

## 2026-11-30 (home, Claude Code, late): #166 read and closed
- Changed: faint rows carry byClass (a foeClass getter on WildEntity, Elite, UberElite, GymLeader; old gym bodies read
  gym leader); dashboard shows "Name (class)"; damage-by-minute holds an ended run at its end-of-run totals with a
  running column; a reroll emits card:offer (reroll: true). smoke-run-trace and elite-class-harness updated; pass.
- Read: run 3 (52 min, 8 gyms, fell to a wild Gengar): 239 PokeCoins/min, Silver piles up late, fire 88% of damage.
- Filed: #183 (keep both held items), #184 (dodge at Speed +6), #185 (HP at run level 100+, balance).
- Stopped at: #166 closed; the branch waits for Jess's merge.

## 2026-11-30 (home, Claude Code, night): #126 reshaped, behavior layer planned, plan-checker built
- Changed: #126 is a standing UI tracker; #61 closed; HUD-STYLE retires slice by slice; tools/ui-library.html deleted
  (ONBOARDING and HUD-STYLE point at tools/library/index.html). plan-checker agent built (Opus, writes its Check report).
- Decided: a shared behavior layer in js/ui/lib/behavior/ (split by reach, our cursor leads browser focus, ARIA on menus,
  controller later); first slice #186 moves Input, MenuCursor, Dialog with no behavior change. Four decision files.
- Checked: the 126a plan's check found 14 issues, all verified (one was my wrong claim about askFlow), all folded in.
- Stopped at: #186's plan awaits Jess's go. No game code touched.

## 2026-12-01 (home), #28 skill adopted; #129 run 1 (combat loop)
- Changed: .claude/skills/improve-codebase-architecture (adapted: Markdown report, scope groups fanned out to the
  read-only architecture-scout agent on Sonnet, cheap Design It Twice, ends at issue filing). Report:
  docs/AI Outputs/Issue-129/Combat Loop Architecture Review.md (18 candidates, every citation checked).
- Decided (Jess): one area per run, Leader AI its own run, presentation out; grilling waits for pickup; candidates are
  own issues (#187 to #202, ready), O and P a comment on #46; #203 suspected HUD bug, #204 cleanup. #28 closed.
- Stopped: branch feature/129-architecture-review, to merge back into feature/126-ui-work-2 before #186.

## 2026-12-01 (home, Claude Code): #186 (126a) behavior layer move built
- Changed: js/ui/lib/behavior/ (input.js, menu-cursor.js, dialog.js; G.Lib.Input, MenuCursor, Dialog); hud-kit.js,
  menu-window-kit.js and G.UI.ask only pass them on (the kit wraps create with CURSOR_ROOM, tooltip and cornersIf).
- Tests: check.js behavior guard (no looks in the folder, the moved code gone from its old homes; bites on HEAD~);
  smoke-ui askFlow adds the mouse-mode ask and the identity check. Six smokes pass; smoke-ui only its 16 known.
- Raised: a script smoke runner with a known-failures baseline would replace most harness-runner spawns (~19k tokens).
- Stopped at: #186 closed (Jess's feel test passed). #182 stays open: plan-checker has not had its real run yet.

## 2026-12-01 (home, Claude Code): #205 smoke runner
- Changed: tools/run-smokes.js (names or the menus group; one line per smoke, NEW failures in full, known ones counted,
  stale baseline entries reported, logs in the OS temp folder, exit 1 on NEW or crash); tools/smoke-known-failures.json
  holds smoke-ui's 16. harness-runner now diagnoses only.
- Found: smokes run beside check.js fail with ERR_NO_BUFFER_SPACE (two NEW console-error lines); alone they pass.

## 2026-12-01 (home, Claude Code): session end
- Closed: #186 (Jess's feel test passed), #205. #182 stays open for plan-checker's first real run (next #126 plan).
- Decided: a branch per slice merged back with --no-ff, "Merge #N: title" (CLAUDE.md Git; decision
  2026-12-01-branch-per-slice-no-ff-merge). Jess set merge.ff false and pull.ff only here.
- Stopped at: next #126 slice not opened; it starts on its own branch.

## 2026-12-01 (home, Claude Code): #206 opened, session end
- Opened #206 (126b, Main Menu rows and region picker onto Preact and MenuCursor) on feature/206-main-menu-preact;
  plan checked by plan-checker (first real run; a steered run was stopped, the neutral one found 14 points, folded in).
- Decided: Main Menu keys match the other menus (no wrap, mouse rule, WASD in the picker); Spanish goes as we touch it
  (strings, comments, unclear names), Spanish retired as a language (#207); GEN_NAMES later (#208). #182 closed.
- plan-checker now gets the plan path, issue number and verbatim issue body, no hints. Stopped at: the #206 build.

## 2026-12-01 (home, Claude Code): #206 built and closed
- Built #206: Main Menu rows and region cards are Preact pieces on two G.Lib.MenuCursors; English strings, 15
  Main-Menu-only lang-en.js entries removed, 8 dev.html row buttons gone. regionFlow +5 checks; menus group green.
- Found in the build: by centre Left jumped to Play (its wider left margin). Jess: Left and Right do nothing, as before;
  rows carry data-cursor-anchor="right" (plan updated). Jess's feel test passed; #206 closed.
- Decided: the lead session plans and builds on Opus (memory). Stopped at: the --no-ff merge into feature/126-ui-work-2.

## 2026-12-01 (home, Claude Code): #102 tooltips opened, board built, plan approved
- Changed: GitHub cleanup (#160 closed as a duplicate, stale status labels off 70 closed issues, type labels, #29 to
  Accepted). Board: Tooltip page gets a live Placement tab (Base UI placement and timing, tunable) and the move badge.
  Plan for #102 written, checked (16 findings folded in) and approved. Filed #209 to #212.
- Decided: tooltips modelled on Base UI (top, flip, across, slide; 400 ms delay as a 0 to 2 s slider; 600 ms warm
  window; arrow; animation; the box takes the pointer; one component that grows into #158); look approved; touch and
  mobile not supported (#72 closed).
- Broke: nothing; no game code touched. Stopped at: #102 build, next session.

## 2026-12-01 (home, Claude Code): #102 tooltips built and closed
- Built #102: G.Lib.TooltipLayer (behavior: Base UI placement, 0.4 s delay, 600 ms warm window, leave rule, Esc,
  data-tip) and G.Lib.Tooltip (board look); every caller loses its place and variant; the old sheet's .sh-detail
  popup became moveTipOf; Tooltip Delay is a 0 to 2 s slider, a saved 1 s moves to 0.4 s once; title tips to data-tip,
  5 lang-en entries gone; touched files' Spanish comments in English. Tests: tools/smoke-tooltip-checks.js shared.
- Beyond the plan: hideTooltip(anchor) closes only that anchor's (the cursor cancelled a waiting mouse tooltip).
- Found: most smoke failures were the tests, not the game; smoke-ui is 3,430 lines and far too slow: #213 filed,
  #102's own checks trimmed (one tooltipFlow, no small-window reruns). Jess's feel test passed; #102 closed.

## 2026-12-01 (home, Claude Code): #213 smoke rebuild opened, runner built, 10 smokes migrated
- Changed: #213 widened to the whole smoke system. tools/run-smokes.js is the new runner (one Chromium, a fresh context
  per test, 6 lanes, files served from memory, --failed, look tests with a contact sheet) with its self-test; the old
  runner is tools/run-old-smokes.js. 62 tests replace 10 old smokes (27 s); berry slot buying moved to items-f3d3-harness.
- Decided: the four rules, tests only test game functionality, no known failures (decision 2026-12-01-213-smoke-tests-
  four-rules); smoke-newcombat and smoke-move-review deleted; no plan-checker on small or tools-only plans.
- Fixed: dev.html preloads the game font over http only (the file:// CORS error on every boot). Stopped at: run-trace.

## 2026-12-01 (home, Claude Code): #213 run-trace and pause-inventory migrated
- Changed: smoke-pause-inventory became 17 tests in tools/smokes/pause-inventory/ (shared steps in
  lib/pause-inventory.js); smoke-run-trace became 3 tests in tools/smokes/dev-gate/. Tests can now boot without ?dev
  (devTools: false, read by lib/boot.js). 82 tests green in 32 s; both old files deleted, ledger filled.
- Decided (Jess): run-trace keeps only the shipped-game checks (boost off by default, no trace and no boost switch
  without ?dev); the trace, the dashboard and the boost switch are dev tooling, 41 checks deleted for review.
- Broke: nothing. Stopped at: evolve.

## 2026-12-01 (home, Claude Code): #213 evolve migrated
- Changed: smoke-evolve became 16 tests: 11 in tools/smokes/evolve/ (lib/evolve.js), 5 Bags, hearts and fatigue ones
  in team-menu/. setTeam takes level, fatigue and friendship and returns uids. Ledger: 45 kept, 5 rewritten, 2 folded.
- Fixed: the Tangela test waits for evo:ready before quitting (flags settle on a frame); the runner ignores requests
  the page cancels (net::ERR_ABORTED, a false team/faint-swap failure). 99 tests green in 37 s.
- Seen once in four full runs: status-fx/enemy-status-places drew freeze and trap off their spot. Stopped at: hud-overlay.

## 2026-12-01 (home, Claude Code): #213 hud-overlay migrated
- Changed: smoke-hud-overlay became 33 tests in tools/smokes/hud/ (boss, player, roster, map, dps, elite; lib/hud.js).
  The runner takes a viewport per test: the HUD tests run at 1920 x 1080, where HUD-STYLE measures its fixed sizes.
  Ledger: 138 kept, 6 rewritten, 4 folded, 8 deleted. 132 tests green in about 53 s.
- Deleted for review: the G.Debug.hudOverlay toggle (dev tool), the kit-file overlap check, and the opt-in --built
  index.html checks (proposed as a post-build check in tools/build.js). Broke: nothing. Stopped at: pause-menu.

## 2026-12-01 (home, Claude Code): #213 pause-menu migrated
- Changed: smoke-pause-menu became 56 tests (pause/, pause-detail/, run-info/, end-run/, run-review/, ev-screen/,
  toast/; libs pause-menu, pause-detail, run-info, end-run, ev-screen). Ledger: 173 kept, 21 rewritten, 9 folded, 2
  deleted (the move list scroll-hide that never ran, the old Team sheet). 188 tests green in about 78 s, three runs.
- Test plumbing: tapKey holds a key two frames (menus read G.Input.tap once a frame); openPauseMenu waits for the
  slide-in to end; hoverTooltip lets scrollIntoView's scroll land first. Fixed flakes: hud/boss/heal-grows-fill
  (raced the half-bar draw, hits and Life Orb), pause-inventory/click-give-swaps (dragged mid-slide). Stopped at: ui.

## 2026-12-01 (home, Claude Code, late): #213 ui migrated, last old smoke gone
- Changed: smoke-ui became 120 tests (moves/, move-shop/, main-menu/, region/, login/, onboarding/, catch/, shop/,
  inventory/, ask/, tooltips/; new libs move-shop, main-menu, first-launch, shop-balls, shop-tms, inventory, ask).
  Ledger: 154 kept, 18 rewritten, 10 folded, 4 deleted (rows 11 and 12 the old pause sheet, 68 G.Debug.catchMath,
  166 the input-module wiring). Its 16 known failures were the old check's fault except the catch window.
- Removed: tools/smoke-ui.js, tools/run-old-smokes.js, tools/smoke-known-failures.json. smoke-tooltip-checks.js is
  now tools/smokes/lib/tooltip-checks.js. setTeam marks its members owned (the Pokedex card hid moves otherwise).
- Suite: 307 / 308 in about 110 s. Red: catch/window-look, a real 2 px bug (panel.clean's 1 px border sits inside
  the 424 px window, so 18 px under the belts, not 20). Stopped at: Jess's call on that fix.

## 2026-12-01 (home, Claude Code, session end): #213 catch window ruled; Quick catch-up
- Decided (Jess): the catch window keeps its 1 px border inside; catch/window-look measures the outer edge, 308 / 308
  green. Jess approved the ledger deletes.
- Wrote amazon-quick-catch-up.md (the 2026-11-22 to 12-01 work and #213 in detail) for Quick's next session; STATE and
  TODO point to it. Stopped at: #213's harness and check.js review, next session on Quick.

## 2026-12-02 (work, Quick): #213 review, laptop timing fixes, the retune test, harness rewrites
- Reviewed check.js and all 74 harnesses against the four rules (ledger). Fixed two checks that could not fail
  (move-riders String Shot sat behind a comment; status-sliceE1 rebind). KNOWN_STALE removed.
- Laptop (weak AMD GPU, 4 lanes) turned timing tests red: status-fx, shake-off-bar, moves-popup-rows, the team swap
  tests, pause opening and closing, weather-change, ask-answered-no now wait on the game, not wall time. 307 / 307.
- Decided (Jess): looks run on the home machine only (tools/cache/smokes-machine.json); the retune test (relations
  first, never a number a retune would change). Engineering calls on the 20 review questions are in the ledger.
- check.js: lint errors and format drift now fail; dropped move_parity, gym_colors, library_doc_colours, dashboard.
  Deleted catchup, hooks, debug-movechecker harnesses. Applied rewrites to about 60 harnesses (about 110 mutants cut).
- NOT RUN: the harness rewrites and the last check.js edit. No js/ game code changed all session.
  Stopped at: run check.js, the risky harnesses and every mutate file (STATE START HERE).

## 2026-12-02 (home, Claude Code): #213 rewrites run, mutation pass, CLAUDE.md trim
- CLAUDE.md trimmed (repeats and who-and-when tags out); the old "Spanish messages stay G.T() keys" line removed, and
  the 2026-10-21 dialogs decision notes the 2026-12-01 Spanish decision supersedes it. Memory files trimmed to match.
- check.js: one red, player-entity compared the DODGE getter by identity (a new object each read); now by value.
  team-harness reads SWAP_LOCK and SWAP_IFRAME (retune test). Mutation pass: 7 MISSED, 22 STALE; 8 removed, 21
  refreshed, all 41 scripts clean. New unchecked behaviors listed on #110; redundant move-sim branches on #204.
- Filed #215 (mutation pass is 9 min, leader-ai 424 s). Stopped at: Jess running run-smokes.js.

## 2026-12-03 (work, Quick): #213 closed
- run-smokes 307 / 307 twice (laptop, 4 lanes, 273.2 s, slowest 9.0 s; the look test skipped here). --failed
  self-test green; check-runner.js now prints only failures. TEST-FIRST names the new runner.
- Close comment posted on #213 (comment 7378153372: end-goal results, 82 smoke deletes
  plus 3 harnesses and 4 check.js steps with reasons, bugs found). Jess reviewed the deletes and closed #213.
- Filed #216 (post-build check for the built index.html, replacing hud-overlay 152 to 154). No game code changed.
  Stopped at: the --no-ff merge into feature/126-ui-work-2, then #209 toasts.

## 2026-12-03 (work, Quick): #209 toasts opened, board Toast page approved
- Read Base UI's toast docs and source (store.ts, ToastRoot, ToastProvider, ToastPositioner). Decision
  2026-12-03-209-toasts-replicate-base-ui: Base UI's behavior, our look, interactive, 5000 ms, bottom left, anchored
  refusals 1500 ms. Opening agreed and posted on #209. Reference: docs/AI Outputs/Issue-209/.
- Board: tools/library toast-draft.js and .css (Look and Live tabs); placeTooltip takes an optional behaviour.
- Blast Radius written (coding-principles plan check): 2 new files, ~10 refusal sites change, ~10 smokes move to one
  reader. No js/ game code changed; check.js not run. Stopped at: Jess's two decisions, then the build plan (home).

## 2026-12-04 (work, Quick): #209 build plan, run HUD layout ruled
- Board: Full Screen Mockups replaces the Basic Editor stub; In Run - Active has six tabs (today, roster right,
  compact row, column, full on demand, roster top left with a selectable DPS place). HUD comparables research saved.
- Decided: the run HUD corners layout (#218 filed); toasts bottom left everywhere; no swipe, any stop holds them;
  anchored refusals keep a caller's time; English-only toast box, no F6, focus by a click. Five decision files.
- #209 build plan written, checked twice by a fresh plan-checker (Check.md, Recheck.md), now revision 4.
- No js/ game code changed (tools/library only); check.js and format not run here. Stopped at: Jess's approval of
  plan revision 4, then the build with tests first.

## 2026-12-04 (work, Quick): #209 toasts built
- Built plan parts A to L, tests first: G.Lib.ToastStore (26-test harness, 12/12 mutants caught), ToastLayer, Toast;
  any stop of the run holds toasts; refusals sit by their button (MenuCursor.refuse); three Spanish toast lines English.
- Decided: anchored toasts run on under the stack's pause, close then remove; smoke timing judged at home (2 files).
- Broke and fixed: an unbound clearTimeout, markup in a behavior file, a hover before slide-in, frame-averaged timing.
  Split ball-sell (4 tests) and ball-arrows-reach-all (2). check.js all passed; toast 19/19; full suite 326/328.
- Jess feel-tested. Stopped at: commit, the #209 close comment and close, the --no-ff merge into feature/126-ui-work-2.

## 2026-12-04 evening (work, Quick): UI issue review, pixelfx move visuals (#220)
- Catch-up: #209 merged and pushed. Reviewed the 25 open area:ui issues. #105 is already built (G.UI.ask draws
  modal.dialog); the old yellow ask Jess still sees is the item choice (#scr-item), which has no issue yet.
- Talked pixelfx (MIT): upgrade the vfx.js move effects, ported top-down, sized from the hitbox fields, rebaked on
  an upgrade pick, canvas sized by measuring with a kept pivot. Jess filed #220 with the porting rules.
- No js/ or tools/ change; check.js not run. Stopped at: picking #218, the #220 lab, or #219.

## 2026-12-05 early (home, Claude Code): tracker cleanup, folder audit
- Tracker: #95 unblocked (#97 closed, perksHp gone). #105 rescoped (Jess) as the umbrella for choice screens that
  bypass G.UI.ask; filed #221 item choice and #222 bond pick under it. #126 sub-issues and list fixed.
- Folder audit written (docs/AI Outputs/Repo-Structure). Removed ohmyposh transfer/, landing-skills/, quick skills/,
  art_test_mockups/ (Jess ran the git rm; the hook blocks it), the empty _delete_/ and ignored local leftovers.
- Decided: out/telemetry/ stays (decision 2026-11-30-166-telemetry-rulings). No game code; check.js not run.
- Stopped at: Jess's picks on the audit findings; DEVLOG is past 40 KB and wants a rotation.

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
