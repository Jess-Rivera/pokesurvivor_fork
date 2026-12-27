# Plan #213: smoke testing rebuilt (runner, pilot, check ledger)

**Status: closed 2026-12-03.** Every step built; results, deletions and bugs found are in the close comment on #213
(https://github.com/Jess-Rivera/pokesurvivor_fork/issues/213#issuecomment-7378153372). Final suite 307 / 307
(273.2 s on the laptop at 4 lanes). Follow-ups: #110, #204, #214, #215, #216. The progress notes below are the history.

Issue: #213. Slice opening agreed with Jess 2026-12-01 (goal, four rules, done-when and end-goal test are in the
issue body). This plan covers build steps 1 to 3 (the runner, the pilot migration, the check ledger); steps 4 to 6
(area migrations, harness and check.js review, cleanup) follow the same shape and are planned per area in the ledger.
All of it lives in `tools/` and never ships, so no game behavior changes in these steps.

## Overview

```mermaid
flowchart LR
  CLI["node tools/run-smokes.js names / folders / --failed"] --> Runner
  Runner -->|"one launch, GPU flags"| Browser[Headless Chromium]
  Runner --> Queue[Test queue]
  Queue --> L1[Lane 1] & L2[Lane 2] & LN[Lane N]
  L1 -->|"fresh context per test"| Test["tools/smokes/area/test.js"]
  Test --> Setup["Shared setup steps"]
  Test --> Looks["Look compare (approved PNG)"]
  Browser -.->|"every request"| Serve["In-memory file cache (no server)"]
  Runner --> Report["Pass/fail summary + last-run file"]
  Queue -->|"after the parallel batch"| Serial[Serial tests, one at a time]
```

## Step 1. The runner

**Where it lives.** `tools/run-smokes.js` is rewritten in place as the runner (same command Jess already uses). New
folder `tools/smokes/`:

| Path | Holds |
|---|---|
| `tools/smokes/<area>/<test>.js` | One test per file. The area folder is the group (`pause`, `shop`, `hud`...). |
| `tools/smokes/lib/` | The runner's parts and the shared setup steps (below). |
| `tools/smokes/looks/<area>/<test>.png` | Approved screenshots, committed. |
| `tools/smokes/selftest/` | Fixture tests that must fail in known ways, used only by the runner's self-test. |

**Command line.** Arguments are test names (`pause/escape-opens-menu`), area folders (`pause`), or nothing (the full
suite). Flags: `--lanes N` (parallel lanes), `--failed` (rerun the last run's failures only), `--update-looks`
(retake approved screenshots and write the contact sheet). Exit code 1 on any failure.

**A test file's contract (prose).** It exports one async function that receives a ready page (fresh context, game
booted to the main menu on `?dev`) plus the shared helpers, and either finishes (pass) or throws with a reason
(fail). Optional fields: a serial tag (timing-sensitive, runs alone after the parallel batch) and a file origin tag
(runs on `file://` instead of the served origin, for anything reading image pixels, fetching files or loading fonts
cross-origin, which only breaks on `file://`, the way Jess plays).

**What the runner does per test.**
1. Opens a new browser context (empty storage, 1280 x 720, scale 1) in the shared browser.
2. Answers every request from the in-memory file cache on a fake `http://` origin (Playwright request interception);
   each file is read from disk once per run. Unknown paths answer 404 and fail the test.
3. Boots `dev.html?dev` to a known start: G loaded, `G.DB.ready()`, guest save, "press to start" passed.
4. Runs the test under a time limit (10 s to start, the issue's target). A timeout, a throw, any page error or any
   console error fails the test with its reason. Rule 2: anything not expected is a failure, so there is no
   "noise" allowance.
5. Closes the context.

**Lanes.** N lanes pull from one queue in one browser. The default N is a named constant set from the pilot's
measurement (step 2). Serial-tagged tests run after the parallel batch, one at a time.

**Report.** One line per failure (test name, reason, the first useful line of any error), then
`passed X / Y in Z s`. Full per-test logs go to the OS temp folder as today. The list of failed test names goes to
`tools/cache/smokes-last-run.json` (already git-ignored) for `--failed`.

**Looks.** A look test screenshots one element or screen after fonts have loaded and with CSS animations disabled,
then compares it with its approved PNG inside the shared browser (both images drawn to a canvas and compared pixel
by pixel, so no new dependency). Over a small per-pixel tolerance (GPU anti-aliasing), it fails and writes expected,
actual and diff images to the temp folder. A test with no approved PNG fails (it does not silently approve itself).
`--update-looks` writes new PNGs and a script-generated HTML contact sheet (old and new side by side) to the temp
folder for Jess to approve before the PNGs are committed.

**Self-test (the runner's end-goal test, written first).** `tools/smokes/selftest/` holds fixtures: one that passes,
one that throws, one that hangs past the limit, one that raises a page error, one that writes to localStorage paired
with one that expects empty storage, one look with no approved PNG. A self-test script runs the runner over them and
checks every verdict, then checks that `--failed` reruns exactly the failing fixtures. Run it whenever the runner
changes; check.js does not run it (it needs a browser).

**Mutation pass (end-goal test, used at the close).** Because every file is served from memory, a mutation is an
edit applied to one cached file before the named tests run; no copy on disk. It reuses `tools/mutate-runner.js`'s
mutant shape (file plus text edits) so the lists read the same. A caught mutation turns its guarding test red.
Built in step 6, not now (YAGNI until there are tests to mutate); named here so the cache is built to allow it.

### Plan check (coding-principles)
- **Reuses:** the Playwright lookup (`PLAYWRIGHT_DIR`, `~/tools/playwright`, Playwright 1.64.1) from the smokes; the
  boot sequence from `tools/smoke-pause.js` (DB ready, guest save, tap-start); the GPU flags from
  `tools/smoke-status-fx.js`; `tools/cache/` for run state; the OS-temp log folder from today's `run-smokes.js`;
  `tools/smoke-tooltip-checks.js` moves into `tools/smokes/lib/` when its first user migrates; `mutate-runner.js`'s
  mutant shape.
- **New:** the runner, the file cache, the look compare and contact sheet, the self-test and its fixtures. Nothing
  existing launches one browser for many tests or serves from memory.
- **Not built:** the mutation pass (step 6); any retry-on-fail (a flaky test is a broken test under rule 2); an HTML
  report for normal runs; CI.
- **Size:** each `lib` file well under 300 lines; no file over 1000.
- **Touched-code cleanups:** `run-smokes.js` loses `SMOKE_GROUPS` (folders are the groups) and the known-failures
  logic once the last old smoke is gone (step 6); until then the old smokes keep running through the old path by
  their `smoke-` names so nothing is lost mid-slice.

## Step 2. Pilot: `smoke-pause.js` (122 lines, 15 checks)

The pilot proves the shape on something small before the big areas.

| Old check group | New test (area `pause`) | Rule notes |
|---|---|---|
| Toggle off: Escape pauses with the pause menu, clock stopped; Escape again resumes, clock runs | `escape-toggles-pause-menu` | One flow, one expected state per step |
| Quiet pause on: Escape pauses with no screen, clock stopped; Escape resumes | `quiet-pause-escape` | Same |
| `quietPause()` defaults and `quietPause(false)` | folded into `quiet-pause-escape` | The toggle has no meaning apart from what Escape does |
| No page or console errors | dropped as a check | The runner fails every test on any page or console error |

Plus one look test, `pause/pause-menu-look` (the open pause menu against its approved PNG), to prove the look path
and the contact sheet. Plus one `file://` test, `boot/boots-on-file` (dev.html on `file://` boots to the main menu with no
page error), since the served origin can no longer catch `file://`-only breaks.

**Measured in the pilot, recorded in the ledger and DEVLOG:** single-test time; full-pilot time at 1, 2, 4, 8, 12 lanes
(repeating the pilot tests to fill the lanes); whether the 0.9 s real-time waits for the pause menu animation dominate
a test's time. If they do, try Playwright's clock control to fast-forward them, and keep it only if the game loop
still behaves (decided with numbers, reported to Jess).

## Step 3. The check ledger

`docs/issue-files/issue-213/check-ledger.md`: one table per old smoke, every check line from the current file (about
1,000 across 18 smokes), and for each: verdict (keep, rewrite, delete, folded into the runner), the new test name, and
for every delete the one-line reason against the four rules. Also a section for the 74 harnesses and the check.js
checks. This is the list Jess reviews at the close. Each area migration (step 4) starts by filling its table, then
moves its tests, then runs its area green.

**Migration order (step 4):** smallest first so the shared setup steps grow before the big areas need them: pause,
team-menu-keys, leader-overlay, berry-slots, status-fx, catch-detail, gym, upgrade-popup, move-review, team,
keep-sell, run-trace, pause-inventory, evolve, hud-overlay, pause-menu, ui (Shop last). `smoke-newcombat` is deleted
without migrating (Jess, 2026-12-01).

## Built so far (2026-12-01)
- Runner `tools/run-smokes.js`, parts in `tools/smokes/lib/` (playwright, serve, boot, setup, expect, looks). The old
  runner is `tools/run-old-smokes.js` until step 6 (a new name instead of sharing the command: simpler than routing
  two kinds of names through one file).
- Self-test `tools/smokes/selftest/check-runner.js` with 8 fixtures: every verdict right; only `on-file` is red, from
  the font bug below.
- Pilot: `pause/escape-toggles-pause-menu`, `pause/quiet-pause-escape`, `pause/pause-menu-look`, `boot/boots-on-file`.
  Tests wait on game state (`G.PauseMenu.isFullyOpen()`, the run clock over 10 frames), no sleeps. About 1.1 s per test
  alone, boot included. Clock control not needed.
- Look test checked both ways: a different approved image fails with expected, actual and diff written; the right one
  passes three runs in a row. Only the map canvas `#game` is hidden (hiding every canvas lost the move type icon).
- Lanes, 48 tests: 1 lane 53 s, 2 lanes 30 s, 4 lanes 19 s, 6 lanes 16 s, 8 lanes 15 s, 12 lanes 15 s. Default 6.
- `eslint.config.js`: browser globals extended to `tools/smokes/**`.
- **Bug found (minor, game side):** on `file://` the `<link rel="preload" ... crossorigin>` for Silver-game.ttf in
  dev.html is blocked by CORS and logs a console error on every boot from disk. The font itself loads (the CSS
  @font-face). `boot/boots-on-file` is red until it is fixed.
- `package.json` format scripts now include `tools/smokes/**/*.js` (they covered `tools/*.js` only).

## Progress at the 2026-12-01 session end
- Migrated (old file deleted): pause, team-menu-keys, leader-overlay, gym, berry-slots, status-fx, catch-detail,
  upgrade-popup, team, keep-sell. Deleted whole: newcombat, move-review (Jess: tests only test game functionality).
- New suite: 62 tests, all green, about 27 s at 6 lanes. Shared steps in tools/smokes/lib/ (setup, expect, looks,
  team-menu, gym, shop, status-fx, catch, upgrade, team, keep-sell). Serial: status-fx/dense-wave-frame-rate,
  team/swap-lock-refuses.
- Left: run-trace, pause-inventory, evolve, hud-overlay, pause-menu, ui; then the harness and check.js review,
  the old runner and known-failures file deleted, the mutation pass, docs.

## Risks
- **Real-time waits.** Many smokes sleep for animations (0.7 to 0.9 s). Under load they can be too short, and they
  are the main cost. Mitigation: wait on a game state instead of a clock where one exists, the clock-control test in
  the pilot, and serial tags for what stays timing-bound.
- **Screenshot stability.** Fonts, animations and anything random can make a look flake. Mitigation: fonts awaited,
  CSS animations off, the game paused or a menu screen, explicit save state. A look that still flakes is rewritten as a
  behavior test or dropped (rule 2).
- **`file://` coverage.** The served origin hides `file://`-only failures (memory: the getImageData SecurityError of
  2026-11-01). Mitigation: the file origin tag, and the boot test on `file://`.
- **Shared setup grows into a framework.** Mitigation: a setup step exists only once two tests use it (DRY on the third
  repeat for anything bigger).
- **Mid-slice the suite is half old, half new.** Both paths run from the same command until step 6.
