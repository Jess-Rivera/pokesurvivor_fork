# TEST-FIRST, how a slice is built test-first (say "tdd")

Adapted from the ideas in mattpocock/skills (tdd). Applies to sim and data logic: combat, moves, stats, gyms, items, shops, saves. UI and feel changes are NOT test-first: use the headless smokes (`node tools/run-smokes.js`; tests tagged for file:// run there, the rest on the runner's in-memory origin) plus Jess's feel test.

## The new game (`pokehades/`)

Decision 2026-12-28-268-minimum-tests. The new game gets the minimum number of tests that show function and intent.

| Kind | What it shows | Number |
|---|---|---|
| Type check and import rules | The code fits together, and the sim does not use the render | No test files |
| System test | A rule that Jess made works, for example "increased" adds and "more" multiplies | One small file for each system that has such a rule |
| Room test, without a browser | The fight does what Jess wants (the list below) | About 5 in total |
| Browser test | The game starts and draws a room | One, and a few for key screens later |
| Feel test | The game plays well | Jess, for each change |

The room tests show these results:
- The same seed and the same commands give the same fight two times. The test compares two new runs, not a saved run.
- Lethal hits in the same step faint both units.
- A dodge protects from the step of the button press.
- A child attack waits for the next step.
- Many random fights give no broken numbers, no entities that stay after their end, and no shot that follows an ID that bitECS used again.

Rules:
- A new test needs a rule that Jess made, or a bug that a feel test did not find.
- "Relations, not values" and the retune test (step 3 of "The cycle") still apply.
- New code gets no mutation files. Step 4 of "The cycle" applies only to the old game.
- Vitest runs the tests. A system test sits next to its file as `name.test.ts`. A room test or a browser test goes in `pokehades/test/`.
- The old tests stay with the old game. The normal check does not run them. For a fix to the old game, run `node tools/check.js --old-game`.

The sections below describe the old game, unless a rule above names them.

## Where tests live
- Harnesses: docs/proposals/*-harness.js (node; `tools/check.js --old-game` finds them by name and fails on a nonzero exit or any FAIL line).
- Mutation checks: docs/proposals/*-mutate.js (manual, `node docs/proposals/<area>-mutate.js`; check.js does not run them).
  Every one runs through tools/mutate-runner.js (#55): a script lists its mutations and calls the runner, which runs them in parallel at low priority (half the cores; `--full` for every core but two, `--workers N`), runs each harness to the end (a caught line says how many checks broke; `-v` lists them all), and reports STALE patterns without stopping. `node tools/mutate-compare.js <script>` checks that the parallel verdicts match one worker's.
- Harness and mutate files never ship, so they are free-edit like tools/. The game-code change they cover still needs the prose plan and Jess's OK (CLAUDE.md "Edit boundary and workflow").
- Quick can write them but cannot run node; it hands Jess the commands.

## The cycle
1. **Seams, in the prose plan.** The plan (no code) has a "Seams" section: each seam under test (the G.* surface you observe from outside), with one line on what it catches and what it misses. Jess's OK on the plan confirms them. No test at an unconfirmed seam.
2. **Vertical slices.** One scenario, then the minimal code to pass it, then repeat. Never write all the scenarios first. Show the red run, then the green run. Write only enough code to pass the test, nothing speculative.
3. **Relations, not values** (Jess, 2026-11-14, decision 2026-11-14-tests-check-relations-not-values). A check compares outputs the code produces with each other. No expected number is written into the test, and no check takes tuning data (js/data numbers, TUNE and BASE constants, balance.md values) as its expectation, so a retune never breaks a test when nothing is wrong. Four kinds:
   - **Parity**: a leader gives the same result as you with the same build (COMBAT-RULES "Host model", LEADER PRINCIPLE).
   - **Does what it says**: a setting moves its output the way its name says, on made-up inputs (x2 doubles, a higher weight never lowers its goal, inside a band counts and a pixel past it does not).
   - **Wiring**: authored data or a game constant arrives where it is used, unchanged (the swap lock in the swap's first frame equals G.Team.SWAP_LOCK). A grep of how files are connected is not wiring.
   - **Shape**: real data passes the validator, and bad data is refused.
   **The retune test** (Jess, 2026-12-02, decision 2026-12-02-213-the-retune-test): a number that would change if the game were retuned is never written into a check, rule values included (the 5 s lock, the 0.5 s i-frames, 2 dodges); read the game's constant instead. A hard number is the last resort, only when no relation can say what the check means and the number cannot be retuned (the output of made-up inputs worked out by hand, a pokeapi fact, a pinned bug value).
   How a leader or a move reads in play is Jess's feel test, never a scripted fight. A scenario that depends on an open owner decision is marked blocked, never guessed. Older checks that pin numbers are converted as they are touched (the sweep issue).
4. **Mutation checks.** Always for a new mechanic or slice. For a bug fix, only when the harness missed the bug. Add or refresh entries in the area's *-mutate.js and run it: a miss is a gap, a STALE pattern means the quoted code moved (refresh it). Keep new code within Prettier's 120 columns or patterns go stale.
5. **Refactor after green only.** Behavior-neutral, with the harness green before and after. At the end of the slice, offer the built-in `/simplify` (reuse and simplification) and `/code-review` (correctness); run them only on Jess's yes.
6. **Spec check, before the final commit.** Compare the diff with what was approved: the slice's plan (concept map or proposal), the MOVE-INTENT entries, and the issue's done condition. List anything missing, anything extra (scope creep), and anything implemented but wrong, quoting the spec line for each. Only `[Approved]` items count as requirements; `[Proposed]` and `[Open]` never do.
7. **Done.** `node tools/check.js` and `npm run format` are clean, and Jess feel-tests the change.

## Mocking
Load the real modules. Stub only what the browser provides (world, camera, FX, the gym clock; the harnesses use a Proxy no-op). Time and randomness are the boundary: pin them. Never mock your own modules or internal collaborators, and assert through the G.* surface, not by reaching into private state. Mutation copies use the existing `<PREFIX>_<FILE>` environment overrides.

## Designing for testability
Adapted from mattpocock/skills (codebase-design). Terms are in docs/specs/engine/glossary.md "Design language".
- **The interface is the test surface.** Callers and tests cross the same seam. If a scenario has to reach past the interface into private state, the module is probably the wrong shape.
- **Take inputs, do not reach for them.** Pass time, randomness and world state in, so a harness can pin them, instead of reading globals deep inside.
- **Return results where it is cheap**, instead of only changing state, so a scenario can assert on the return.
- **Small surface.** Fewer functions and parameters mean fewer scenarios and simpler setup.
- **Deletion test before adding a wrapper.** If deleting it would leave the complexity where it was, do not add it.
- **One variation is not a seam.** Do not add an indirection layer for a variation that does not exist yet.
- **When modules merge or move (a refactor):**
  - Keep the scenarios (converted to relations when touched); delete one only when its behavior is gone.
  - Repoint the harness source maps and the *-mutate.js file paths (the `<PREFIX>_<FILE>` overrides) and refresh any STALE pattern.
  - Update the dev.html script list and the `NEED` array in js/main.js for any file added, removed or reordered.
  - Do not rename Spanish identifiers or i18n keys, keep old saves loading, and watch per-frame hot paths.
  - The harness is green before and after (step 5 above).

## Tests that do not count
- **Implementation-coupled**: breaks on a refactor with no behavior change.
- **Tautological**: the expectation is computed the way the code computes it, so it passes by construction.
- **Value-pinned**: it asserts a number from tuning data or a hand-worked value, so a retune breaks it with nothing wrong (step 3).
- **Horizontal**: all scenarios written first, then all the code. They verify imagined behavior.
