# #139 8c build plan, part 1: friendship and fatigue at the run end (draft 2026-11-30)

Status: approved 2026-11-30 and built the same day; Jess to feel-test.

## Built (differences from the plan)
- The rounding and clamping live only in the G.Copies setters (setFriendship rounds and clamps 0 to 255, setFatigue
  clamps 0 to 100%); G.Friendship hands them raw sums. The first mutation run showed the copies in friendship.js were
  never the ones that mattered.
- G.Copies.setCaughtIn (on a compact copy) also exported: catch.js sets the ball on a held catch's copy, which is rolled
  before the throw (#173). Starters get the Poke Ball through a per-method table in copies.js.
- tools/evolutions_data.js stops with an error on an affection row that needs no known move (only Sylveon's older row
  has affection, and it needs a Fairy move), so LATER.friendship could go.
- Tests: docs/proposals/friendship-harness.js (F1 to F6, F10, F11), evolve-harness.js F8 block,
  docs/proposals/friendship-mutate.js (32 mutants, all caught).
- Feel-test aid: G.Debug.friendship(slot, friendship, fatiguePercent) on dev.html?dev.
Opening: 139 - 8c Friendship Slice Opening.md (this folder). Rules: decisions 2026-11-29-139-8c-friendship-fatigue-model
and 2026-11-29-139-8c-opening-rulings. Closes #161 when 8c closes.

## Parts of 8c (this file is part 1)

| Part | What | Tests |
|---|---|---|
| 1 (this) | Friendship and fatigue change at every run end, the caught-in field, friendship evolutions open | F1 to F6, F8, F10, F11 |
| 2 | Fatigue items, the bag menu and the Items Bag, Shop rows | F7 |
| 3 | Bars on the detail panel, the down arrow on every portrait | F9 |
| 4 | In-run flags (move, party, feats) and the ready toast | F12, F13 |
| 5 | Run-end screen shows the changes (moved to #181, decision 2026-11-30-139-8c-part-5-split) | F14 |

## Flow at the run end

```mermaid
flowchart TD
  E["game.js endRun<br/>(fall, win or quit, solo only)"] --> S["G.Catch.settle<br/>(this run's catches become copies, fatigue 0)"]
  S --> M["game.js gathers each team copy's minutes<br/>field: G.DpsHistory.fieldSeconds<br/>fainted and faints: G.RunStats"]
  M --> F["G.Friendship.settleRun(save, run)"]
  F --> A["team copies: friendship change from run-start fatigue,<br/>then fatigue built"]
  F --> B["every other copy: fatigue recovers"]
  A --> C["G.DB.commit('run')"]
  B --> C
  F -. "returns the per-copy changes" .-> P5["part 5: run-end screen"]
```

## What changes, file by file

| File | Change |
|---|---|
| js/systems/friendship.js (new, G.Friendship) | Frozen TUNE table with every number from the decision (0.75 gain a field minute, bench share 0.5, 0.375 a fainted minute, 10 a faint, gain cut 0.5, exhausted line from 80% at 0.5 down to 0.1, loss boost 0.5, fatigue +0.4% field, +0.2% bench, -0.4% sat out). Pure functions: the gain multiplier, the loss multiplier, one copy's friendship change, one copy's fatigue change, and settleRun, which applies both to the save and returns, per changed copy, friendship and fatigue before and after. |
| js/systems/copies.js | Two new compact keys, listed in the header: `w` fatigue in hundredths of a percent (0 to 10000, left out at 0) and `q` the ball the copy was caught in (a js/data/balls.js id, left out when unknown). read() gains `fatigue` (0 to 1) and `caughtIn` (ball id or null). New setters setFriendship (whole, clamped 0 to 255, left out at the species' base) and setFatigue (clamped 0 to 10000). roll() takes an optional ball. |
| js/game.js endRun | After G.Catch.settle and before the commit: solo runs only, build the team list (copy uid, field seconds, fainted seconds, faints) from the records it already keeps, and call G.Friendship.settleRun with the run's seconds. Runs on every end (win, loss, quit, F4). About 15 lines; game.js is already 1661 lines. |
| js/systems/catch.js | A successful throw records its ball on the held copy. A recruited Lost Pokemon is held with the Poke Ball (R6). |
| js/core/db.js obtain | A starter copy is made with the Poke Ball (R6). |
| tools/evolutions_data.js, then js/data/evolutions.js regenerated | A friendship row gives the route a `friendship` threshold (160, or 220 for Pikachu from Pichu, Swadloon, Chimecho) instead of `later: 'friendship'`. A friendship row that also needs a time of day keeps `later: 'time'` (D1), Sylveon keeps `later: 'move'` (D2); both still carry the threshold for later. |
| js/systems/evolution.js | missingFor adds "Needs friendship 160 (now 120)" when below the threshold (the Evolve tooltip names friendship, F8). The `friendship` entry in LATER becomes dead and goes. |
| js/core/debug-run-screens.js | New dev command G.Debug.friendship(slot, friendship, fatigue %), shaped like the existing evset: the copy in that team slot gets the values through the new Copies setters, clamped, saved, marked as debug like evset, and printed. With no values it only prints the copy's current friendship and fatigue. Needs ?dev like every debug command. |
| dev.html, js/main.js NEED, build list | Register friendship.js after copies.js. |

## How the numbers are read
- Run minutes: the run clock (`time`, pause excluded). Field: G.DpsHistory.fieldSeconds per team slot. Fainted:
  G.RunStats.downTime (an open faint counted to the run end). Faints: G.RunStats.member(...).faints.
- Bench = run seconds minus field minus fainted, never below 0 (the two records can overlap by a second at a swap).
- Friendship uses the fatigue saved at the run start. Nothing changes fatigue during a run, so reading the copy's
  fatigue before writing the new one is the run-start value (F3) with no extra field.
- The friendship change is rounded to a whole number, then the result clamped 0 to 255 (F1). Fatigue is kept in
  hundredths of a percent and rounded once per run end.
- A team copy fainted for the whole run builds no fatigue but still loses friendship for the faints and time down.
- Recovery: every owned copy not on this run's team, including copies just caught, drops 0.4% per run minute, floored at 0 (F6).

## Plan check
- Reuses: G.DpsHistory.fieldSeconds, G.RunStats.downTime and member, the evTeam pattern in game.js (one entry per copy),
  G.Copies.read and its compact-key pattern, the balls.js ids, the generator's LATER_COLUMNS table.
- New: G.Friendship (the rules have no owner today; G.Copies stores fields and holds no run rules, and it is 749 lines).
  Two Copies setters and two keys (nothing stores fatigue or a ball today).
- Not built here: fatigue items, bars, the arrow, flags, the ready popup, the run-end screen (parts 2 to 5); the Luxury
  Ball multiplier (#177); co-op runs change nothing (co-op is deferred, `deferred` note only).
- Where it lives: rules in js/systems (simulation side); game.js only gathers inputs; no UI touched in part 1.
- Size: game.js over 1000 already (+15); copies.js about 790; evolution.js about 160.
- Touched-code cleanups: remove the dead LATER.friendship text; the copies.js header lists `w` and `q`.

## Tests first (written before the build)
- New docs/proposals/friendship-harness.js, added to tools/check.js: F1 (hand-derived changes for set minutes, faints and
  fatigue, whole and clamped), F2 (more alive minutes never lower it, one more faint never raises it), F3 (run-start
  fatigue used), F4 (the same inputs give the same change for every end kind, through settleRun), F5 (team fatigue rates and
  cap), F6 (sat-out recovery and floor), F10 (ball recorded on a catch, a starter and a Lost Pokemon; kept through evolve
  and a save round trip), F11 (a copy with no `w` or `q` reads fatigue 0 and caughtIn null and settles without error).
- New docs/proposals/friendship-mutate.js: mutants on each TUNE number and each clamp, all killed.
- evolve-harness.js updated in place: E7 drops Golbat from "never ready"; F8 adds Golbat ready at exactly 160 and not
  at 159 with no candy, Pichu at 220, the greyed line naming the points, and Eevee's Espeon and Umbreon plus Sylveon still
  "later" at 255.
- The evolutions.js diff after the regenerate changes only friendship routes.

## Ruled
- 2026-11-30 (Jess): a G.Debug command sets a copy's friendship and fatigue for feel-testing (table row above).
