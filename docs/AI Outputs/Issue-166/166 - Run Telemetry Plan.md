# #166 Run Telemetry: build plan

Status: decisions ruled by Jess 2026-11-30 (below); waiting on Jess's OK to build. Slice opening (goal, done, end-goal test): the #166 issue body.
Branch: feature/166-run-telemetry. Builds on #124 (the run pace trace, js/core/debug-run-trace.js).

## How the data flows

```mermaid
flowchart LR
  subgraph Game["Game systems (sim)"]
    GM[game.js: start, 10 s / 60 s clock, cards, pickups, end, payout]
    PL[player.js: cast, faint, revive, level up]
    EN[enemy.js: kill credit per move]
    SP[spawner.js: hordes, elites]
    CA[catch.js / candy.js: catch, candy]
    GY[gym.js / gym-arena.js: fight start, end]
    SH[shops.js: pair, visit, buy]
  end
  RS[G.RunStats: per member and per move counters]
  HK["G.Debug.traceEvent (no-op without ?dev)"]
  TR[debug-run-trace.js: rows in memory]
  F[(out/telemetry/run-trace-*.json, committed)]
  DB[tools/telemetry-dashboard.js]
  H[out/telemetry/dashboard.html, committed]
  PL --> RS
  EN --> RS
  GM & PL & SP & CA & GY & SH --> HK --> TR
  RS -. read at 60 s and end .-> TR
  TR -- "G.Debug.runTrace('save'), Jess moves the file" --> F --> DB --> H
```

## Parts

| # | Part | Where it lives | What changes |
|---|---|---|---|
| A | One trace hook | js/core/debug.js | A single `traceEvent(kind, detail)` on G.Debug, a no-op until the run trace attaches it under ?dev. Replaces the two #124 hooks (G.Game.runRecorder, G.Shops.recorder), so each new event site is one guarded line, not a new hook per module. |
| B | Per-move counters | js/systems/run-stats.js | Each member's record gains casts, hits, damage and kills per move id. Damage with no move id (DoT ticks, anything unnamed) goes in an "other" bucket so the move sums equal the member's damage. Leader teams already get no record, so leaders cost nothing. |
| C | Kill credit per move | js/entities/enemy.js | Beside the existing last hitter, the enemy remembers the last move that hit it; payKill passes it to RunStats.kill. |
| D | Cast count | js/entities/player.js `cast` | One line: count the cast in RunStats (team only, the record is null for leaders). |
| E | Event sites | game.js, player.js, spawner.js, catch.js, candy.js, gym.js, gym-arena.js, shops.js | One guarded traceEvent line each: run start (region, team species, level, held items, moves; upgrades owned; PokeCoin and Silver balance; build date), level up, card offered and picked (all three options), item and coin pickup, an evolution-ready flag met (G.EvoFlags), member faint and revive, horde start, elite spawn, catch (species, ball, rescue or Lost), candy drop (size), shop buy (item id now, not only kind and cost), gym fight start and end, run end, payout. |
| F | Payout after the fact | js/game.js endRun | The end row today is written before the payout is calculated. A second event right after the payout carries the four parts, the multiplier and the total, plus friendship and fatigue changes (G.Friendship.settleRun already returns them) and catches kept or lost (G.Catch.settle already returns them). |
| G | Gym summary row | js/systems/gym.js | Reuses the existing fight readout (`fight`: start time, HP taken, lowest HP) and adds leader, result, your faints, leader faints. Swaps and dodges come from G.LeaderInfo for switched gyms (1 and 2); GymBrain gyms (3 to 8) leave them empty. |
| H | The trace itself | js/core/debug-run-trace.js | Light row every 10 s, heavy row every 60 s (one frozen table: `lightEvery: 10, heavyEvery: 60`), event rows, a format version (2; #124 traces were 1), compact JSON on save. Save note points at out/telemetry/. |
| I | Dashboard | new tools/telemetry-dashboard.js | Reads every trace in out/telemetry/, writes out/telemetry/dashboard.html (committed with the traces), one self-contained page (inline SVG charts, works on file://). Sections below. |
| J | Old summary retired | tools/run-pace-summary.js | Deleted (Jess 2026-11-30: the dashboard covers its tables); the trace's save note stops naming it. |
| K | Repo | .gitignore (done), tools/check.js | check.js syntax-checks the new tool, like the others. |

## Trace shape (format 2)

| Row | When | Fields |
|---|---|---|
| start | run start | region, build date (newest changelog entry), team: per member species, level, held items, moves; upgrades owned; PokeCoins, Silver |
| light | every 10 s | time, kills, Silver earned and balance, PokeCoins picked up, world level, your level, per member level and HP, enemies alive, elites and hordes so far |
| heavy | every 60 s | per member: RunStats counters and per move casts, hits, damage, kills (running totals) |
| event | as it happens | one row per kind listed in part E, with its time |
| shops, visit | as #124 | unchanged, visit lists the item ids bought |
| gym | fight end | part G |
| end | run end | how it ended (fall, quit, crash), totals, per member RunStats and DPS totals, per move totals |
| payout | right after end | the four parts, multiplier, total, friendship and fatigue per member, catches kept or lost |

## Dashboard sections (one per agreed question)

| Section | Shows |
|---|---|
| 1 PokeCoins | Per run: total and the four parts as a stacked bar; average per minute played |
| 2 Shop pairs | Per pair: average arrival time, Silver earned since the last pair, balance on arrival |
| 3 Moves | Damage by move (all runs), damage share per move over time from heavy rows, casts and kills |
| 4 Run ends | Per run: length, how it ended, where (gyms beaten, world level), what killed the last member if known |
| 5 Upgrades | Each card: times offered, times picked, pick rate |

Plus a header line: runs read, total minutes, the oldest and newest trace.

## Plan check

- **Reuses:** G.RunStats and G.DpsHistory (per member counters), enemy.js lastHitBy and payKill, gym.js fight readout,
  G.Friendship.settleRun and G.Catch.settle return values, the #124 trace store and save, the smoke-run-trace.js
  browser setup, tools/dashboard.js's file layout as a pattern (not its code).
- **New:** traceEvent on G.Debug (part A); per move counters in RunStats (B); last move on the enemy (C);
  tools/telemetry-dashboard.js (I). No new game file, no dev.html or NEED change.
- **Not built:** a "win" ending (the game has none today: runs end in a fall, a quit or the crash save); in-run
  evolution events (evolution happens only in the Team Menu; the ready flags are recorded instead); auto-save of traces (manual by agreement); the leader
  decision trace (stays as is in tools/cache/).
- **Size:** game.js grows by about 12 lines (already over 1000 at 1710; no split in this slice). debug-run-trace.js
  from 140 to about 350. run-stats.js about +40. The dashboard tool about 350.
- **Touched-code cleanups:** the two #124 hooks fold into traceEvent; gym.js `noteCast` has no caller (check, then
  remove if dead).

## Risks

- **Hooks in many systems.** Each is one guarded line and a no-op without ?dev, but a renamed function can silently
  stop an event. The smoke forces every event, so a missing one fails the test.
- **Move sums.** "Per move damage adds up to team damage" holds only if every damage path reports to RunStats.
  Unnamed damage lands in "other", so the sum holds and "other" shows how much is unattributed.
- **Gym fight in the smoke.** Forcing a real gym fight headless is slow; smoke-gym.js already does it, the run trace
  smoke borrows its setup.
- **Old traces.** Format 1 traces were dropped, so the dashboard reads format 2 only.

## Decisions (Jess 2026-11-30)

1. The dashboard HTML goes in out/telemetry/ and is committed with the traces.
2. One shared hook (part A) replaces the two #124 hooks.
3. Evolution: the run records the "ready to evolve" flags it sets (G.EvoFlags), one event each.
4. tools/run-pace-summary.js is retired; its done-condition line goes.
