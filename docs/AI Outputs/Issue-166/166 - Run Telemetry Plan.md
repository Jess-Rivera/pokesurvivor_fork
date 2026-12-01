# #166 Run Telemetry: build plan

Status: revision 2 (2026-11-30), after the plan-checker trial (166 - Plan Check (trial).md, 18 findings, all
verified) and Jess's rulings on it. Waiting on Jess's OK to build. Slice opening (goal, done, end-goal test): the
#166 issue body. Branch: feature/166-run-telemetry. Builds on #124 (js/core/debug-run-trace.js).

## How the data flows

```mermaid
flowchart LR
  subgraph Sim["Game systems (sim), always loaded"]
    MS[move-sim.js: move:cast, move:hit]
    GM[game.js: run start, cards, pickups, evo flags, end, payout]
    PL[player.js / player-sim-pass.js: faint, revive, level up, dodge]
    SP[spawner.js: horde, elite]
    CA[catch.js / candy.js: catch, candy]
    GY[gym.js / gym-arena.js: fight start, leader swap, fight end]
    SH[shops.js: pair, visit, buy]
  end
  BUS[G.SimBus: plain-data events, already in NEED]
  TR["debug-run-trace.js: subscribes only under ?dev"]
  F[(out/telemetry/run-trace-*.json, committed)]
  DB[tools/telemetry-dashboard.js]
  H[out/telemetry/dashboard.html, committed]
  Sim --> BUS --> TR
  TR -- "G.Debug.runTrace('save'), Jess moves the file" --> F --> DB --> H
```

## Parts

| # | Part | Where it lives | What changes |
|---|---|---|---|
| A | The channel | js/core/simbus.js (unchanged), js/core/debug-run-trace.js | The trace subscribes to G.SimBus once at boot, only under ?dev (Jess 2026-11-30, replaces the traceEvent idea). The two #124 hooks (G.Game.runRecorder, G.Shops.recorder) become SimBus events and their hook fields go. SimBus is in NEED, so an emit never depends on a debug file (decision 2026-11-14-debug-split-files-stay-out-of-need). |
| B | Move events gain two facts | js/systems/move-sim.js (the two move:hit sites) | move:hit adds the owner's team slot and whether the hit killed. move:cast already has ownerSlot. With these, every per-move count lives in the trace; RunStats and enemy.js do not change, and normal play runs no extra counting (checker #4). |
| C | DoT and unnamed damage | debug-run-trace.js | DoT ticks emit no move:hit (enemy.js:297, player.js:714). The trace takes each member's total damage from G.DpsHistory on the heavy row and books the difference as "other", so per-move plus other equals the member's damage. |
| D | New sim events | the owning module, one emit each | run:start and run:end (game.js), run:payout (game.js, after the payout is computed), card:offer and card:pick (game.js level-up callback, all three options), pickup (game.js onCollect, coins and items), evo:ready (game.js, see part F), member:faint with attacker species and move when known (Player.hurt's `who`), member:revive, member:level (player.js gainXp), horde:start and elite:spawn (spawner.js), catch (catch.js: species, ball, rescue or Lost), catch:lost (catch.js settle on a quit, the held count), candy (candy.js: size), shop:pair, shop:visit, shop:buy with the item id (shops.js), gym:start and gym:end (gym.js), leader:swap (gym-arena.js voluntary), dodge (player-sim-pass.js:62, tagged yours or the leader's). Plain-data payloads per the SimBus rules. |
| E | End reason and payout | js/game.js endRun | run:end carries the reason: fall (dead), quit (keepsEvs false) or crash (keepsEvs true), from the arguments endRun already has (checker #6). run:payout follows the payout: the four parts, multiplier, total, friendship and fatigue per member (the return of G.Friendship.settleRun, discarded today at game.js:580), catches placed, pending (box full) and lost (checker #7), candy by size for the run. |
| F | Evolution-ready flags | js/game.js (beside the G.EvoFlags.step call, :1249) | game.js compares the tracker's met sets before and after each step and emits evo:ready for a new one. evo-flags.js stays pure (checker #9). |
| G | Gym summary row | js/systems/gym.js | gym:end is emitted from onWin (result won) and from endRun when a fight is still open (result lost; checker #8). It carries the existing fight readout (start, HP taken, lowest HP), the leader, your faints and the leader's faints in the fight (RunStats faints at start and end; the leader team's dead count), and both sides' swaps and dodges, counted by the trace from leader:swap, slot:switch and dodge events between gym:start and gym:end (Jess 2026-11-30: both; checker #1). Leader swaps and dodges exist only for Player-entity gyms. |
| H | The trace itself | js/core/debug-run-trace.js | Light row every 10 s, heavy row every 60 s (frozen table: lightEvery 10, heavyEvery 60) on the existing per-frame tick. Elites and hordes so far are counted from their spawn events (checker #17). Format version 2, compact JSON, save note names out/telemetry/. Header comment rewritten. |
| I | Dashboard | new tools/telemetry-dashboard.js | Reads every trace in out/telemetry/, writes out/telemetry/dashboard.html (committed), one self-contained page with inline SVG charts that works on file://. |
| J | Old summary retired | tools/run-pace-summary.js | Deleted (Jess 2026-11-30). |

## Trace shape (format 2)

| Row | When | Fields |
|---|---|---|
| start | run:start | region, build date (newest changelog entry), team: per member species, level, held items, moves; upgrades owned (save upgrade levels); PokeCoins, Silver |
| light | every 10 s | time, kills, Silver earned and balance, PokeCoins picked up, world level, your level, per member level and HP, enemies alive, elites and hordes so far |
| heavy | every 60 s | per member: RunStats counters, damage total (DpsHistory), per move casts, hits, damage, kills, plus "other" damage |
| event | as it happens | one row per event in part D, with its time |
| gym | gym:end | part G |
| end | run:end | reason, final light and heavy values |
| payout | run:payout | part E |

## Dashboard sections

| Section | Shows |
|---|---|
| 1 PokeCoins | Per run: total and the four parts as a stacked bar; average per minute played |
| 2 Shop pairs | Per pair: average arrival time, Silver earned since the last pair, balance on arrival |
| 3 Moves | Damage by move (all runs), damage share over time from heavy rows, casts and kills, the "other" share |
| 4 Run ends | Per run: length, reason, gyms beaten, world level, what fainted the last member (from member:faint) |
| 5 Upgrades | Each card: times offered, times picked, pick rate |

Header line: runs read, total minutes, oldest and newest trace.

## Plan check

- **Reuses:** G.SimBus (channel, isolation, plain data; the existing move:cast, move:hit, slot:switch, gym:badge
  events), G.DpsHistory (member damage totals), G.RunStats (per member counters, read only), the gym.js fight
  readout, the return values of G.Friendship.settleRun and G.Catch.settle, the #124 store and save, the
  smoke-run-trace.js browser setup and smoke-gym.js's gym entry.
- **New:** SimBus event types in part D, two fields on move:hit, tools/telemetry-dashboard.js. No new game file, no
  dev.html or NEED change, no save field.
- **Not built:** a win ending (none exists), in-run evolution (flags instead), auto-save of traces, any change to the
  leader decision trace.
- **Runs without ?dev:** the emits (cheap, synchronous, no subscriber). Nothing counts or stores without ?dev.
- **Size:** game.js about +20 lines (1710 today, already over 1000; no split this slice). debug-run-trace.js from 140
  to about 400 (the subscriber and the rows). The dashboard tool about 350. Other modules: one emit per event.
- **Touched-code cleanups:** the two #124 hook fields and their call sites go (replaced by events).
- **Docs touched at slice close:** ONBOARDING.md (the trace line, :100), docs/SIM-PRESENT-BOUNDARY.md (new event
  types, if it lists them), GLOSSARY if "trace" or "telemetry" needs a line, STATE, TODO, DEVLOG, changelog (no: dev
  only).

## End-goal test (tools/smoke-run-trace.js, extended in place; file://, ?dev)

Run 1 forces every event and quits: catch, catch lost on the quit, member faint (with attacker) and revive, level
up, card offered and picked, coin pickup, item pickup, shop pair, shop visit and buy, horde start, elite spawn, candy
drop, an evolution-ready flag, a gym fight won (with a leader swap and a dodge from each side). Run 2 enters a gym and
loses it (the team falls). Run 3 ends through the crash path. Checks:
- Every row kind and event kind is present with sensible values; the file carries format 2.
- Light rows every 10 s and heavy rows every 60 s of run time.
- PokeCoin parts times the multiplier equal the paid total and the save's coin gain.
- Per member, per-move damage plus "other" equals the DpsHistory damage; "other" is a minority share in run 1.
- End reasons read quit, fall, crash; run 2 has a gym row with result lost.
- The dashboard script, run on the three traces in a temp folder, shows numbers in all five sections.

## Risks

- **An emit site renamed or skipped** stops an event silently; the smoke forces every event kind, so it fails.
- **move:hit payload change:** existing subscribers read only the fields they know, so two added fields break
  nothing; the leader AI reads move events (LeaderInfo), so the build checks its harness stays green.
- **The crash path in a headless test** may need a dev command to trigger; if none exists, the smoke calls the same
  quit function with the crash flag.
- **Old traces:** format 1 traces were dropped; the dashboard reads format 2 only.

## Built (2026-11-30): where the code differs from this plan

- **Run clock:** the trace reads the run clock in its own dev-only animation frame loop, so the game loop keeps no
  hook (part A removed both #124 hooks; part H had assumed the old per-frame hook).
- **Swaps:** one 'team:swap' event from G.Team.swap covers yours and the leader's (the leader's voluntary swap goes
  through it), instead of a separate leader:swap in gym-arena.js.
- **Faint attacker:** Player.hurt's `who` is the dev log's attacker note (G.Log is on with ?dev). Wild shots, contact
  and hazards pass it; a leader's move and a burn or poison tick do not, so those faints read unknown.
- **Payload names:** SimBus merges the payload over `{ type }`, so no payload names a field `type` or `kind` that the
  trace uses (horde: pokemonType; pickup: pickup; shops: shop).
- **Harnesses:** five Node harnesses now load simbus.js (catch.js, candy.js, shops.js, events.js emit); the
  shop-screens wiring regex and one shops mutation follow the new lines.
- **After the read (2026-11-30):** member:faint carries byClass (wild, elite, uber elite, gym leader; each enemy class's
  foeClass getter; old gym bodies read gym leader). A reroll emits card:offer with reroll: true from run-ui.js (the
  reroll lives there). The damage-by-minute table holds an ended run at its end-of-run totals and counts runs still going.
