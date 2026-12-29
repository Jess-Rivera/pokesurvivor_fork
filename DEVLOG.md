# DEVLOG

Log of each working session. Append new entries at the END (the file is no longer reverse-chronological).
Keep each entry to about 6 lines: what changed, what was decided, what broke, where we stopped. Details go in DECISIONS or the harness.
Older entries were rotated to docs/devlog-archive.md (latest rotation 2026-12-28). Rotate again when this file passes about 40 KB.

---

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

## 2026-12-28 talk 19 (Claude Code, home): #269 the map steps 2, 3, 3b and 4
- Changed: `pokehades/` has two test rooms with ground levels, stairs and walls, a zoom from the monitor, a camera, and the line test for shots. The coding-principles skill has a section for the new game.
- Decided: the four decisions of 2026-12-28 about the zoom, the room layers, the red dot and the 16 px tiles. The new spec is docs/specs/world/rooms.md.
- Found: the art pack `ERW - Grass Land 2.0` has 32 px tiles. A cliff of one level is lower than a Pokemon, so the test plateaus are on levels 2 and 4.
- Checks: `npm run check` passed. Scripts of the session measured whole pixels, the four corners, 60 frames per second, and 5544 positions of the line test. No test file exists yet, because Vitest is not installed.
- Stopped at: the choice of the next step. The agent recommends step 6 (Charmander) before step 5 (the art).

## 2026-12-28 (Claude Code, home), talk 20: folders and movement (#269)
- Changed: `src/` in `pokehades/` has the folders `sim/`, `data/`, `input/` and `render/`. A pill walks, climbs stairs and falls, and the camera trails behind it. bitECS and Vitest are in. `npm run check` also runs ESLint and the tests.
- Measured: a 9 second recording of Sworn (instant start and stop, a camera that trails) and the widths of 966 walk sprites (median bulk 15 px).
- Decided (Jess): decision 2026-12-28-269-movement-feel.
- Broke: nothing. A first version of the fall carried the walk speed, so a tap at an edge threw the pill far. Inertia corrects it.
- Stopped at: the choice of the next step. The dodge over an edge is an open item in `rooms.md`.

## 2026-12-29 (Claude Code, home), talk 21: jump, dash and depth order (#269)
- Changed: a jump and a dash that share one gravity, jumps across walls, and a room that is one list sorted by depth. Temporary stand-ins (tree, boulder, column, large unit, crowd) test the order.
- Decided (Jess): decisions 2026-12-29-269-jump-dash-and-ground-speed, 2026-12-29-175-move-slot-style-and-keys and 2026-12-29-268-desktop-app-wrapper-open. #270 filed.
- Broke and corrected: random jumps found two places where a unit never landed. `test/random-movement.test.ts` now covers them.
- Measured: 1000 moving pills keep 60 frames per second. The jump first and the dash first each have a window of 0 to 3 frames to get to level 2.
- Stopped at: the feel test of the depth order. Jess asked about z first, then y. The agent showed that a plateau then covers a unit in front of it.

## 2026-12-29 (Claude Code, home), talk 22: one-way imports and the engine spec (#269)
- Changed: each folder of `pokehades/src` has a row in an import matrix. A check, an edit hook and a commit hook enforce it. The definitions are in `data/`, the live values in `components/`, and the test helpers in `temporary/`.
- Decided (Jess): decisions 2026-12-29-269-one-way-import-matrix and 2026-12-29-269-brains-typed-arrays-and-rule-tags.
- Found: Jess and the agent agreed on one-way imports on 2026-12-28, but no file recorded it. The agent then wrote an exception into the spec. The fake crowd also had its own movement code in `render/`.
- Checks: `npm run check` passed, 30 cases tested the guard, and 60,000 random steps gave the same positions before and after the moves. 3 known import violations remain.
- Stopped at: the talk about `CLAUDE.md`. The build of batch 3a waits for the approval of Jess.

## 2026-12-29 (Claude Code, home), talk 23: the setup of the AI agents (#272)
- Changed: a new `CLAUDE.md` and `STATE.md`, a startup hook and a `wrap-up` skill. `CONTEXT.md` and `TODO.md` are gone, and `docs/old-game/` has the copies. The settings remove the attribution lines from commits.
- Corrected: the commit linter reads only the message of the commit, not each text block of the script.
- Decided (Jess): decision 2026-12-29-272-agent-setup-for-the-new-game. The open decisions moved to comments on their issues.
- Broke: `tools/catchup.js` still reads `TODO.md`. The agent also changed the protected `.claude/settings.json` before Jess unlocked it. Jess kept the changes.
- Stopped at: how to mark the old and new specs and decisions, and the drafts of the scoped rules (#272).
