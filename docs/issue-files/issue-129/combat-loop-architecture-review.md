# Combat Loop Architecture Review (#129, run 1)

2026-12-01. Skill: improve-codebase-architecture. Three architecture-scout passes (Sonnet), merged and checked by the
lead session. Terms: docs/specs/engine/glossary.md "Design language". No code; every refactor below is behavior-neutral and goes through
the normal slice shape, prose plan and plan-checker.

## Scope

| Scope group | Files | Lines | Commits since 2026-10-01 |
|---|---|---|---|
| Player side | game.js, player.js, player-sim-pass.js, stats.js | ~3,650 | 88, 70, 3, 28 |
| Enemy side and shared rules | enemy.js, elite.js, uber-elite.js, elites.js, spawner.js, projectile.js, combat.js, hazards.js, status.js, stages.js, simbus.js | ~3,900 | enemy.js 59, combat.js 37, the rest 16 or fewer |
| Move system | move-route, move-sim, move-geom, move-effects, team-cards, move-resolver, move-handler, move-attributes | ~3,500 | move-sim 30, move-effects 29, the rest 14 or fewer |

Left out: Leader AI (its own run), presentation (move-render, fx, vfx, js/ui/), js/net/ (deferred), generated data.

Harness picture: no harness drives game.js `update()` or `endRun()`; the Enemy.update harness runs only to the end of
the status block and swallows the rest (status-sliceA-harness.js:29). Most cards below raise that coverage.

## How the candidates relate

```mermaid
graph TD
  subgraph Hits
    B[B one defender rule]
    G[G one strike description]
    C[C move hit recipients]
  end
  subgraph SimFacts[Sim facts to the bus]
    A[A enemy hit and faint events]
    N[N records listen on the bus]
  end
  subgraph Enemy
    D[D wild personalities]
    H[H one DoT engine]
    I[I EnemyMgr removal and payout]
    Q[Q wave director]
  end
  subgraph Run[Run rules out of game.js]
    F[F faint ruling]
    J[J run progression]
    M[M payout and record]
  end
  A --> D
  A --> N
  G --> B
  C --> B
  I --> O[O frame order and sides, #46]
  G --> O
```

## Candidates

| | Candidate | Strength | Main files | Related issues |
|---|---|---|---|---|
| A | Enemy hit and faint as sim facts | Strong | enemy.js | SIM-PRESENT-BOUNDARY, #166 |
| B | One defender rule for hits on a Player entity | Strong | player.js, stats.js, leader-belief.js | #46, #109 |
| C | Move hit recipients, one per target kind | Strong | move-effects.js, move-sim.js | #13, #14, #44 |
| D | Wild personalities as a brain beside the body | Strong (large) | enemy.js | #12, #13, #14 |
| E | Team cards: fold apart from card text | Strong | team-cards.js | |
| F | Run faint ruling out of the frame loop | Strong | game.js, team.js | #48 |
| G | One strike description for shots, hazards and touch | Worth exploring | combat.js, hazards.js, enemy.js | #46, #44 |
| H | One damage-over-time engine | Worth exploring | enemy.js, status.js | |
| I | EnemyMgr: one removal path, named payout, pinned straggler recycling | Worth exploring | enemy.js | #46 |
| J | Run progression: XP in, levels out | Worth exploring | game.js, player.js | #48 |
| K | Move-sim: one cast pipeline | Worth exploring | move-sim.js | #38, #14 |
| L | Special handler in one place | Worth exploring | move-handler, move-attributes, move-resolver, move-effects | |
| M | Run payout and record out of endRun | Worth exploring | game.js, run-stats.js | decision F5 |
| N | Run records listen on the bus | Worth exploring | player.js, run-stats, dps-history | #166, #91 |
| O | Frame order and "which foe counts" (sides) | Speculative | game.js and 8+ readers | #46, #48 |
| P | Named caster contract | Speculative | move-sim.js, move-effects.js | #46 |
| Q | Wave director (Spawner and Elites) | Speculative | spawner.js, elites.js | |
| R | Fold move-route into move-sim | Speculative | move-route.js | #38, #121 |

**Filed (Jess accepted all, 2026-12-01):** A #187, B #188, C #189, D #190, E #191, F #192, G #193, H #194, I #195,
J #196, K #197, L #198, M #199, N #200, Q #201, R #202. O and P are a comment on #46. The suspected HUD bug is #203 and
the small cleanups are #204. Each issue is grilled when it is picked up.

---

### A. Enemy hit and faint as sim facts (Strong)

**Files:** enemy.js:242-319 (`hurt`, `showHurt`), 432-482 (`die`); simbus.js; docs/SIM-PRESENT-BOUNDARY.md:33, 55.

**Problem:**
- `hurt` and `die` do the sim work (HP, shield, morale, knockback, loot, XP) and call FX, Audio, Camera and the Animator inline. enemy.js has 58 direct presentation calls.
- SIM-PRESENT-BOUNDARY names Enemy.hurt "the poster child" (line 33) and marks it unblocked (line 55). No enemy hit or faint event exists yet.
- This is why the Enemy.update harness stops at the status block.
- The same leak shows elsewhere: the Elite and UberElite bar-tag drawing, Hazards.detonate, `Spawner.say`, and `TYPE_COLOR` and `G.FX.dmgText` inside move-effects.js (183, 303, 332, 383, 480).

**Solution:** `hurt` and `die` change state and emit plain facts (enemy hit, enemy faint, shield break). One presentation file subscribes at boot, following the gym-present.js pattern, and does the numbers, sparks, animation, burst, kick and sound. Loot and XP stay in the sim.

**Benefits:**
- Locality: every enemy-hit visual lives in one subscriber.
- Tests: the real hurt, die and update path runs in a harness against a recording of the bus, and the stub boilerplate in five harnesses shrinks.
- Unlocks D.

```mermaid
graph LR
  Hurt[Enemy.hurt and die] --> FX[G.FX]
  Hurt --> Audio[G.Audio]
  Hurt --> Cam[G.Camera]
  Hurt --> Loot[Drops and XP]
```
```mermaid
graph LR
  Hurt[Enemy.hurt and die] --> Bus[SimBus enemy hit and faint]
  Hurt --> Loot[Drops and XP]
  Bus --> Pres[enemy presentation file]
  Pres --> FX[FX, Audio, Camera]
  Bus --> Tape[harness recording]
```

**Cost:**
- One new presentation script (dev.html and NEED).
- Repoint the stubs in the status-sliceA, C, D1 and E1 harnesses and in the elites harness.
- The co-op copies in `hurt` (enemy.js:254-259) stay as they are (deferred).
- No save or i18n risk.

**Decision conflicts:** none; this implements SIM-PRESENT-BOUNDARY.

### B. One defender rule for hits on a Player entity (Strong)

**Files:** player.js:747-869 (`hurt`), 769-777 (the log recompute), 839-840 (Focus Sash clock); stats.js:242-265; leader-belief.js:149-173.

**Problem:** the defender math exists three times.
1. `hurt` (defense, then type x weather x berry guard, then reduction x melee cushion, then the shield).
2. A dev-log recompute inside `hurt`.
3. Belief's `hitOnLeader`, whose comment says it mirrors `hurt` "exact". It is a hand-kept copy, and it already omits the berry guard, Power Stone, guard-break and shield. That may be deliberate, since it's an estimate, but nothing says so.

`hurt` is about 120 lines mixing the number with its consequences (i-frames, sound, Sash, run stats, faint, bus). The Focus Sash cooldown reads `performance.now()`, so a harness cannot pin it.

**Solution:** split `hurt` into a pure incoming-damage step (hit and defender facts in, number and breakdown out), which `hurt`, the dev log and Belief all call, and the consequences in one place with the clock passed in.

**Benefits:**
- Locality: a change to the cushion or the guard order is one edit.
- Leverage: Belief's copy and the log recompute go away.
- Tests: hit-parity, stat-stage and player-entity harnesses pin the number with no FX.

```mermaid
graph LR
  Hurt[PlayerEntity.hurt] --> Def[applyPlayerDefense]
  Hurt --> C1[type, weather, cushion copy]
  Hurt --> LogC[log recompute]
  Bel[Belief hitOnLeader] --> Def
  Bel --> C2[type, weather, cushion copy]
```
```mermaid
graph LR
  Hurt[PlayerEntity.hurt] --> Dmg[incoming damage]
  Bel[Belief hitOnLeader] --> Dmg
  LogN[G.Log] --> Dmg
  Dmg --> Def[applyPlayerDefense]
  Hurt --> Cons[consequences, clock passed in]
```

**Cost:**
- Possibly a new file (player.js is 1,394 lines).
- Repoint hit-parity-harness and its mutate file.
- Expect the refactor to expose a drift between the copies; deciding what Belief should estimate is a grilling question.

**Decision conflicts:** none; it builds on 2026-10-17-stat-formulas-centralized-in-g-stats-js.

### C. Move hit recipients, one per target kind (Strong)

**Files:** move-effects.js:360-361 (`APPLY`), 413-432 (`PL`), 461-473 (`applyHit`); move-sim.js:96-104, 905-981, 1006-1036.

**Problem:**
- A hit forks on target kind twice:
  - in move-effects, where `PL` is a second, partial copy of `APPLY` whose `special` entry skips handlers with a one-time `console.warn` ("not applied to the player yet");
  - in move-sim, where `collide` and `eachFoe` branch on an enemy owner against a player owner, with a different hit key and event id per kind.
- The `move:hit` payload is built twice (`collide` and `chain`).
- Mimic rides on the shared player-hit path.
- A new rider means editing two tables, and the second one fails quietly.

**Solution:** one hit-recipient adapter per target kind (wild or elite enemy, Player entity, destructible prop). Each owns its candidate pool, hit key, defense half, the riders it takes and its event fields. The sim applies a hit without branching on kind, and one builder makes `move:hit`.

**Benefits:**
- Locality: a new rider or handler states what it does to each kind of target in one place, so the "not applied yet" gaps become visible and testable.
- Tests: adapters pinned with fake targets, plus a check that the player table covers the wild table.

```mermaid
graph LR
  Sim[move-sim collide and chain] -->|owner has foes| Foes[owner.foes]
  Sim -->|else| EM[EnemyMgr and props]
  Sim --> AH[applyHit]
  AH -->|isPlayer| PL[PL table]
  AH -->|else| AP[APPLY table]
```
```mermaid
graph LR
  Sim[move-sim step] --> HR[hit recipient]
  HR --> Wild[wild and elite]
  HR --> Plr[Player entity]
  HR --> Prop[prop]
  HR --> Ev[one move:hit builder]
```

**Cost:**
- A new script or a split of move-effects.js.
- Five harnesses read these paths (move-riders, move-sim, move-selfcast, hit-parity, gym-leader); check tools/mutate-runner.js.
- Keep the documented Enemy.hurt I8 exception (move-effects.js:29).

### D. Wild personalities as a brain beside the body (Strong, large)

**Files:** enemy.js:534-862 (`update`), 880-1260 (carrier, morale, band, seek, flank), 1297-1353 (`special`), 1864-1870 (thief escape); events.js:161; spawner.js:117-136.

**Problem:**
- One 330-line `update` holds every personality as `this.behavior === ...` branches (thief, bomber, shielder, jumper, charger, band holder), plus about 400 lines of movement subsystems on the same class.
- The thief alone lives in four places: `update`, `die`, `EnemyMgr.update`, and events.js, which sets an undeclared `e.life`.
- `behavior` is reassigned mid-life ("carrier").
- The class already has two variation seams (subclass hooks used by Elite, and a delegated `brain` used by gym bosses), and wild personalities use neither.

**Solution:** a wild unit gets the gym-boss shape. A body (HP, status, grid, knockback, drawing) plus a personality chosen once from the def, which owns its timers, returns intended movement, and answers the "which behavior am I" questions other modules ask today.

**Benefits:**
- Locality: one personality per file or section.
- Tests: a body plus a personality stepped with a pinned rng (enemy.js has 26 raw random calls).
- The next enemy kind adds a personality, not a branch.

```mermaid
graph LR
  Upd[WildEntity.update] --> Thief
  Upd --> Bomber
  Upd --> Charger
  Upd --> Band
  Upd --> Seek
  Upd --> Flank
  Mgr[EnemyMgr.update] --> Thief
  Ev[events.js] --> Thief
```
```mermaid
graph LR
  Upd[WildEntity.update: status, terrain, motion] --> Per[personality step]
  Per --> Thief
  Per --> Charger
  Per --> Band
  Per --> Seek
  Mgr[EnemyMgr.update] --> Per
```

**Cost:**
- 1 to 3 new scripts.
- The hottest file, so merge risk.
- Repoint the speed-band, status and elite harnesses.
- Needs a feel test. Do it after A.

**Decision conflicts:** none; it extends 2026-10-31-boss-ai-leaves-enemy-js-shared-body-plus-a-brain.

### E. Team cards: fold apart from card text (Strong)

**Files:** team-cards.js:37-520 (fold, store, `defOf`) against 522-755 (`stepText`, `hintText`, `summary`, `changes`, `takenBy` and the rest); 541-548 (display colours in `STATS`).

**Problem:**
- About 230 lines of English card wording and pause-menu row building sit in a module the sim loads.
- The sim needs only `defOf`, `gateMul`, `durOf`, `regen` and `vit`, while the text has eight UI readers.
- `defOf` already handles a missing store, yet move-sim.js:90 and move-render.js:515 re-guard it.

**Solution:** a fold-and-store module and a card-text module that reads it. `defOf` becomes the only def lookup.

**Benefits:**
- Locality: fold edits and wording edits stop colliding in one file.
- Tests: the fold is pinnable with no presentation; the team-cards, ui-readers and run-stats harnesses convert in place.

```mermaid
graph LR
  Sim[move-sim, move-effects, player] --> TC[team-cards: fold, store, text]
  UI[sheet, pause, hud-dps, levelup] --> TC
```
```mermaid
graph LR
  Sim[move-sim, move-effects, player] --> TF[team-cards fold and store]
  UI[sheet, pause, hud-dps, levelup] --> TT[team-card text]
  TT --> TF
```

**Cost:**
- One new script and about 8 UI callers repointed.
- `selfOnly` and `hasStat` stay in the fold (decision 2026-10-31-2-buff-learn-limit). Card wording follows decision 2026-11-11-84.

### F. Run faint ruling out of the frame loop (Strong)

**Files:** game.js:1183-1223 (the faint branch of `update`), 1103-1104 (`deathT`, `redoUsed`), 1186 and 316 (two copies of the living-roster filter).

**Problem:**
- `update` opens with 40 lines of faint handling: swap to the next member, the Re-Do run item, the faint beat, and `endRun`.
- The rules are interleaved with FX, audio, toasts and dev-log codes.
- Re-Do's state is two closure variables.
- Testing "last member faints, Re-Do revives once" needs the whole game closure.

**Solution:** the team decides the outcome (swap in X, revive and resume, or fall after the beat) from the roster, run items and beat time, and game.js applies the verdict. `redoUsed` and `deathT` move to that run state.

**Benefits:**
- Locality: beside the other swap rulings (decision 2026-11-09-42-one-swap-clock-and-one-swap-point).
- Tests: a plain-data scenario in team-harness.js.

```mermaid
graph LR
  Upd[game.js update] --> Roster[roster scan]
  Upd --> Redo[redoUsed closure]
  Upd --> Death[deathT closure]
  Upd --> FXA[FX and Audio]
  Upd --> End[endRun]
```
```mermaid
graph LR
  Upd[game.js update] -->|ask| FR[team faint ruling]
  FR -->|verdict| Upd
  Upd --> FXA[FX and Audio]
  Upd --> End[endRun]
```

**Cost:** probably no new script (team.js; check its size). No save or i18n risk.

### G. One strike description for shots, hazards and touch (Worth exploring)

**Files:** combat.js:10-81; hazards.js:55-78; enemy.js:1264-1353; projectile.js:21-28.

**Problem:**
- The "wild attack factor to `takeHit`" bundle is assembled three times (shot hit, contact, hazard), each with its own STAB code and its own flat-damage fallback.
- Hazards hurt the global `G.Game.player`, while enemies aim at `nearestPlayer`, so "who gets hurt" is inconsistent.
- Contact has five bolted-on cases (rocky helmet, flank, gym dash, rival, thief).

**Solution:** the attacker produces one strike description; shots, hazards and touch carry it, and one resolver hands it to a target from a caller-supplied list. This is the attacker half of B, and the target list is what #46 needs.

```mermaid
graph LR
  Shot[shot hit] --> TH[takeHit]
  Touch[contact] --> TH
  Haz[hazards] --> TH
```
```mermaid
graph LR
  Enemy[enemy shoot, special, touch] --> Strike[strike description]
  Strike --> Hit[one hit resolver]
  Hit --> Tgt[target list]
```

**Cost:** no new script needed. Repoint status-sliceA-harness. Pairs naturally with B.

### H. One damage-over-time engine (Worth exploring)

**Files:** enemy.js:100-116, 341-385, 559-586; status.js:76-87, 197-237, 297-312.

**Problem:**
- status.js calls itself "ONE engine for every host", yet enemies keep their own burn and poison fields and tick them in `Enemy.update`, mirroring `Status.tick` step for step.
- `applyBurn` and `applyPoison` mirror `Status.applyDot`.
- Every status reader handles both shapes; `damage()` has three fallbacks.
- 28 field references in enemy.js and more across 8 files.

**Solution:** one DoT state on every host, ticked only by the shared engine. Keep `burnBy` credit (#91) and the Fire Spin case.

**Benefits:** a burn or toxic retune is one edit; the harness checks one engine instead of parity.

```mermaid
graph LR
  EU[Enemy.update] --> EB[enemy burn and poison tick]
  ST[Status.tick] --> SD[stDot tick]
```
```mermaid
graph LR
  EU[Enemy.update] --> ST[Status.tick]
  PU[Player update] --> ST
  ST --> One[one DoT state]
```

**Cost:** touches 8 files, including status-fx.js and items.js. Enemy status is not saved, so no save risk.

### I. EnemyMgr: one removal path, named payout, pinned straggler recycling (Worth exploring)

**Files:** enemy.js:1604-1951; `remove` at 1644-1649; removal copies at 1857, 1867, 1876, 1896; `payKill` 1812-1826; gym-arena.js:341.

**Problem:**
- Taking a unit off the roster is written four times inside `EnemyMgr.update` (kill, thief escape, leaving, straggler), next to an unused `remove()`.
- `payKill` hard-codes the payout chain and the arena re-calls it.
- `update` also smooths the player's velocity onto player fields, rebuilds the grid, and teleports stragglers using camera geometry, so roster behavior depends on the screen.

**Solution:** one removal path with a reason; a named payout step; straggler recycling with its view inputs passed in. The spatial grid (about 45 callers) is an optional split.

```mermaid
graph LR
  U[EnemyMgr.update] --> S1[remove copy: kill]
  U --> S2[remove copy: thief]
  U --> S3[remove copy: leaving]
  U --> S4[remove copy: straggler]
  U --> Cam[G.Camera]
```
```mermaid
graph LR
  U[EnemyMgr.update] --> Rem[remove with reason]
  U --> Pay[payKill]
  U --> Rec[recycle stragglers]
  Rec --> View[view inputs passed in]
```

**Cost:** mostly inside enemy.js. Keep the co-op hooks. Overlaps #46.

### J. Run progression: XP in, levels out (Worth exploring)

**Files:** game.js:979-992 (`onCollect`), 1525-1533 (`grantLevels`), 1564-1568 (`debugLevelUp`), 725-754 (`maybeLevelUp`).

**Problem:**
- "Gain XP, sync the bench, emit run:level" is written twice and has already drifted: `grantLevels` skips the co-op factor and the log.
- `debugLevelUp` is a third path that bumps the level and skips the bench sync.
- `onCollect` is a 60-line dispatch on pickup kind.

**Solution:** one module owns XP in, levels out, and all three paths call it. The pickup effects could separately become a kind-to-effect table.

```mermaid
graph LR
  OC[onCollect] --> GX[gainXp, sync, emit]
  GL[grantLevels] --> GX2[gainXp, sync, emit copy]
  DL[debugLevelUp] --> PL[level bump only]
```
```mermaid
graph LR
  OC[onCollect] --> RP[run progression]
  GL[grantLevels] --> RP
  DL[debugLevelUp] --> RP
```

**Cost:** no save risk. Keep the 1.1 s card delay (decision 2026-11-10-level-up-rattle-then-cards-with-confetti). Overlaps #48.

### K. Move-sim: one cast pipeline (Worth exploring)

**Files:** move-sim.js:441-472 (`castSlot`), 583-611 (`spawnPersistent`), 481-547 (commitments), 1063-1067 against 623-624.

**Problem:**
- The cast record and the `move:cast` event are built twice, and they have drifted: the persistent cast omits `ownerUid`, `ownerSlot`, `rival` and `enemy`.
- `checkEnd` re-derives faint and stun rules that `upkeepPersistent` already applies.

**Solution:** one cast pipeline (gate, fizzle, record, event) for both paths. The commitments, already a closed cluster, could become their own module.

```mermaid
graph LR
  T[turn] --> CS[castSlot builds cast and event]
  UP[upkeepPersistent] --> SP[spawnPersistent builds cast and event]
```
```mermaid
graph LR
  T[turn] --> CP[one cast pipeline]
  UP[upkeepPersistent] --> CP
  CP --> CM[commitments]
```

**Cost:** the second-hottest file. Shared module state complicates splitting out the commitments. Overlaps #38 and #14.

### L. Special handler in one place (Worth exploring)

**Files:** move-attributes.js:189-201; move-handler.js:14-30; move-resolver.js:71-104; move-effects.js:63-64, 317-339, 420-422; also move-info.js, player.js and hud.js.

**Problem:**
- A handler's params are declared twice (grammar and registry), its trigger lives in the registry, its executor sits in `SPECIAL`, and its player-side behavior is a second branch.
- Movement skills are found by scanning payloads by name from three readers.
- Understanding one handler means visiting six modules.

**Solution:** one entry per handler (params, trigger, wild executor, Player-entity executor or an explicit "not applicable"), which the rest read. A missing player executor becomes a load-time error. MOVE-AXIS-SCHEMA stays the canonical shape.

```mermaid
graph LR
  MA[move-attributes params] -.duplicate.- MH[move-handler params and trigger]
  MH --> MR[move-resolver]
  ME[move-effects SPECIAL and PL.special]
```
```mermaid
graph LR
  H[handler entry] --> MA2[move-attributes]
  H --> MR2[move-resolver]
  H --> ME2[move-effects]
```

**Cost:** repoint validate_moves, move_parity and export_data. Pairs with C.

### M. Run payout and record out of endRun (Worth exploring)

**Files:** game.js:575-675 (`endRun`), 543-574 (Region Best), 706-716 (`clean`).

**Problem:**
- `endRun` is 100 lines doing about ten jobs, in an order that matters but is not written down.
- `clean()` reads `performance.now()`.
- Region Best was already sent to run-stats by decision 2026-11-14-structural-review-new-files-count (F5) and is still in game.js.

**Solution:** a pure payout calculation and a clean-run check (clock passed in); `endRun` stays the sequencer; Region Best goes to run-stats.

```mermaid
graph LR
  ER[endRun] --> P[payout inline]
  ER --> RB[Region Best]
  ER --> CL[clean reads the clock]
```
```mermaid
graph LR
  ER[endRun sequencer] --> PO[payout]
  ER --> CL[clean, clock passed in]
  ER --> RS[run-stats Region Best]
```

**Cost:**
- Save-write order must be kept exactly.
- The payout's Spanish keys (`tiempo`, `derrotados`, `jefes`, `recogidas`) double as breakdown text; leave them.

### N. Run records listen on the bus (Worth exploring)

**Files:** player.js:736-741, 848-849, 1052-1064, 1124-1128; simbus.js.

**Problem:**
- PlayerEntity writes to RunStats and DpsHistory directly and reads `G.Game.st.time`, while also emitting `member:faint` and `member:revive` for the run trace. Two paths report the same facts.
- A bare entity (a leader's mon) carries `team.runStats` guards because the records leaked in.

**Solution:** the records subscribe to bus events, and the entity only emits, with the run clock in the payload.

```mermaid
graph LR
  PE[PlayerEntity] --> RS[RunStats]
  PE --> DH[DpsHistory]
  PE --> SB[SimBus for trace]
```
```mermaid
graph LR
  PE[PlayerEntity] --> SB[SimBus]
  SB --> RS[RunStats]
  SB --> DH[DpsHistory]
  SB --> TR[run trace]
```

**Cost:**
- Today the bus is documented as feeding presentation and the dev trace. Making game records depend on it changes its role, which needs a ruling on SIM-PRESENT-BOUNDARY first.
- Per-hit events on the hot path; check a dense frame.

### O. Frame order and "which foe counts" (Speculative)

**Problem:**
- `update` is a 20-step call list whose order matters but is documented only in line comments, with five co-op forks inline.
- `G.Game.player` is read from 32 files.
- "Which foe counts" is answered by reading flags (`boss`, `elite`, `leaving`, `remote`, `isRival`) in 8+ places, with `foeClass` the only named kind.

**Solution:** a named frame order a headless harness can run, and one place that says what counts as a foe. This is mostly the groundwork of #46; design after G and I.

### P. Named caster contract (Speculative)

**Problem:** the move sim reads and writes about 25 duck-typed fields on any owner (Player entity, gym leader's mon, old boss body), with no list.

**Solution:** a documented owner interface with defaults, so a harness fake is one object and a gym leader's gaps are explicit. Mostly documentation; ties to #46.

### Q. Wave director (Speculative)

**Problem:**
- Spawner and Elites call each other (cap and rate dips around an elite).
- `spawnOne` mixes the roll, placement, shiny, density and announcement.
- Dev knobs live on the shipped module.
- The elites harness replaces `G.Spawner` wholesale.

**Solution:** one wave director owning cap, rate, elite window and rolls, with rng and placement passed in, and announcements as events. After I. The elite cadence is marked temporary until gyms (elites.js:7); check decision 2026-11-15-125-opening-xp-boost-off-by-default before moving the XP-boost knobs.

### R. Fold move-route into move-sim (Speculative)

**Problem:** move-route.js is 30 lines (routed filter, camera view feed, swap clear). The swap-clear rule is repeated at gym-arena.js:325 and debug.js:1009. It fails the deletion test.

**Solution:** the sim takes the view and swap itself and keeps a thin `routed` lookup for the UI. Worth it only if #38 wants one swap place.

## Not architecture: small findings

| Finding | Evidence | Suggested home |
|---|---|---|
| Likely bug: a persistent cast emits `move:cast` without the `enemy` flag, and the HUD listener checks only that flag and a matching slot id. A gym leader starting a persistent move you also carry probably resets your HUD cooldown ring. Not reproduced. | move-sim.js:604-611; move-render.js:512 | New bug issue (needs-triage) |
| Stale headers: move-handler.js "not listed in dev.html" (it is, dev.html:905); move-sim.js and move-effects.js "only with ?dev&newcombat" (the flag is gone) | move-handler.js:9; move-resolver.js:10; move-sim.js:6; move-effects.js:5 | One cleanup issue |
| Dead code: `scaled()` returns its input | spawner.js:93-95 | Same cleanup issue |
| Unused parameters on `Projectiles.update`, and shot culling depends on the camera | projectile.js:30, 51 | Same cleanup issue |
| Thief lifetime set on an undeclared field | events.js:161 | Folded into D |

## Top recommendation

**A first (enemy hit and faint as sim facts).**
- It is already specified and marked unblocked in SIM-PRESENT-BOUNDARY.
- It is mechanical and behavior-neutral, and it adds one file.
- It removes the main reason Enemy.update is untestable past the status block, which makes D (the biggest win, on the hottest file) workable afterwards.

**Suggested order after A:**
1. B with G (both halves of a hit on a Player entity).
2. E and F (small, contained).
3. C with L.
4. H and I.
5. D.
6. O, P and Q when #46 starts.

## Verification

Every `file:line` above was opened by the lead session; all held. Ones read directly:
- game.js 316, 543, 575, 597-603, 706-716, 979-992, 1103, 1183-1199, 1524-1534, 1562-1569;
- player.js 736-777, 836-841, 864;
- leader-belief.js 148-173;
- move-effects.js 360-432, 459-472, and the presentation calls;
- move-sim.js 4-7, 441-472, 583-611, 908-960, 1017;
- move-render.js 510-516;
- team-cards.js 541-548;
- move-handler.js 8-10, and dev.html 905;
- SIM-PRESENT-BOUNDARY 33 and 55;
- status-sliceA-harness 29;
- enemy.js behavior branches, the removal splices, `remove`, and lines 559-566;
- combat.js 28-37; hazards.js 55-74; status.js 297-303; spawner.js 93-95; projectile.js 30; events.js 161.

## Not checked

- player.js lines 1-740 and stats.js lines 1-175, beyond the cited lines.
- move-geom.js, the motion table at move-sim.js 710-900, and move-attributes.js beyond grep.
- tools/mutate-runner.js mappings (every card that repoints harnesses should check them).
- Whether `hitOnLeader`'s omissions are intentional (a question for grilling B).
- Leader AI files (the next run).
