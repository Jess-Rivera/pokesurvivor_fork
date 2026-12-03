## #213 closed: smoke testing rebuilt

### End-goal test
- Full suite (work laptop, 4 lanes): 307 / 307 green, no known failures, in 273.2 s (slowest test
  pause-detail/stat-hex-corner-tooltips 9.0 s). Target: under 5 min, any one test under 10 s. The one look test
  was skipped here, since looks run on the home machine only.
- Mutation pass: all 41 `docs/proposals/*-mutate.js` catch every mutant. The pass found 7 MISSED and 22 STALE:
  8 dead mutants removed, 21 refreshed (commit f0582821). The harness rewrites had already cut about 110 mutants
  that only a source grep could catch. A full pass takes about 9 min, 424 s of it leader-ai-mutate (#215).
- `--failed`: `tools/smokes/selftest/check-runner.js` is green. 8 fixtures (4 pass, 4 fail in known ways: throw,
  hang, page error, unapproved look), each verdict and reason checked, and `--failed` reruns exactly the 4
  failures. It now prints only failures.

### Done when
- [x] Every browser smoke in tools/ moved to `tools/run-smokes.js` and `tools/smokes/AREA/TEST.js`. 18 old smokes,
  976 checks: 711 kept, 89 rewritten, 50 folded, 82 deleted, plus smoke-newcombat.js (44 checks) deleted whole.
- [x] All 74 harnesses and every check.js step reviewed against the four rules (verdicts in Check ledger.md).
- [x] Gone: tools/smoke-known-failures.json, the known-failures logic, check.js's stale-harness skip list
  (KNOWN_STALE), tools/smoke-newcombat.js.
- [x] Lanes measured (48 tests): 1 lane 53 s, 2 lanes 30 s, 4 lanes 19 s, 6 lanes 16 s, 8 and 12 lanes 15 s.
  Default 6; a machine can override it in tools/cache/smokes-machine.json.
- [x] Docs: TEST-FIRST, ONBOARDING, the harness-runner agent. CLAUDE.md no longer names the smokes.

### Deletions (one reason per group; each row's own line is in Check ledger.md)
| What | Count | Reason |
|---|---|---|
| smoke-newcombat.js (whole file) | 44 | Jess, 2026-12-01: tested the retired newcombat dev path |
| smoke-move-review.js (whole file) | 23 | rule 3: tests the Move Review dev tool, not the game |
| smoke-run-trace.js | 41 of 46 | rule 3: the run trace is a ?dev tool |
| hud-overlay 21, 22, 81, 82; ui 68 | 5 | rule 3: G.Debug.hudOverlay and G.Debug.catchMath are dev tools |
| hud-overlay 152 to 154 | 3 | opt-in `--built` only, and index.html is gitignored (replaced by #216) |
| hud-overlay 151; ui 166 | 2 | rule 3: code layout and module wiring, not anything the player sees |
| pause-menu 128; ui 11, 12 | 3 | the old Team and pause sheets show only on a library load failure or in co-op (deferred) |
| pause-menu 125 | 1 | never ran: the move list holds four moves and cannot overflow |
| berry-slots 13 | 1 | rule 1: berrySlotPrice is G.Items.slotPrice, so it cannot fail |
| berry-slots 14 | 1 | rule 4: duplicate of ground-items-harness section 7 |
| leader-overlay 6 | 1 | rule 2: a frame-rate floor has no exact answer (frame-rate collapse is a feel problem) |
| leader-overlay 7 | 1 | rule 4: duplicate of pause/quiet-pause-escape |
| smoke-gym.js Brock run | | rule 4: Brock is a G.GymLeader like Misty, same code path; gyms.js validate() covers his data |
| catchup, hooks, debug-movechecker harnesses | 3 files | rule 3: dev tools (catchup.js, .claude/hooks, G.Debug.movechecker) |
| check.js: move_parity | 1 step | rule 1: a report that never gates |
| check.js: gym_colors, library_doc_colours, dashboard | 3 steps | rule 3: they feed dev tools only |

### Bugs found
- Fixed (minor, game side): on file://, dev.html's font preload logged a CORS console error on every boot.
  `boot/boots-on-file` caught it.
- Fixed (checks that could not fail): move-riders' String Shot -2 check sat after a `//`; status-sliceE1's rebind
  check only failed in one case; status-sliceC had an empty if block, and its stand-still check ran with movement
  stubbed; status-sliceA section 9 logged "skipped" instead of failing; leader-stats had a dead LS_HUD entry;
  player-entity compared the DODGE getter by identity.
- Fixed (stale): drops pass text, shops and shop-screens "opens soon" checks, stale harness headers (ledger list).
- Laptop timing: about 7 tests went red on a weak GPU. They now wait on game state, not wall time.
- Major (needs a redesign): none.

### Follow-ups
- #110: behaviors with no check now (11 movement rules from player-move-trace's golden replay, a stunned leader
  attacking, an inactive slot reading the card-changed def, the Decider reading Belief not Info, takeSlotInput,
  shakeStep).
- #204: two redundant move-sim branches. #214: held move list into game data. #215: mutation run speed.
- #216: a post-build check for the built index.html (bundle libraries load, overlay layer mounts), replacing
  hud-overlay 152 to 154.
