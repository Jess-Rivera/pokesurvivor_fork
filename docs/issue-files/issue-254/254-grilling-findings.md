# #254 Missions rework: grilling findings (2026-12-08)

Source: the grilling session of 2026-12-08 in Claude Code. The session had two rounds. Then Jess moved #254 out of
the slice #239 + #240, because the rework is larger than a UI slice (decision
2026-12-08-254-missions-rework-own-branch). The rework gets its own branch. This file keeps each answer and each
open branch for that work.

## Design tree

```mermaid
graph TD
  P[M1 Purpose: vary play and a steady income] --> R[M2 Reset: a count of runs]
  P --> POOL[M7 Pool: tracked telemetry]
  R --> T[M4 Three tiers]
  R --> RC[M11 Run that counts: O3]
  R --> RS[M12 At the reset: new set]
  T --> SR[Single-Run: inside one run]
  T --> MR[Multi-Run: across runs]
  T --> AC[Achievement: replaces the 30]
  SR --> RR[M3 + M13 Reroll for PokeCoins]
  MR --> RR
  POOL --> K[M15 Goal kinds: count, constraint, build, record]
  POOL --> OLD[M8 The 13 old templates retire]
  AC --> PR[M5 Prizes: PokeCoins, end-game items later]
  K --> VIS[O7 In-run visibility]
  RR --> CURVE[O6 Reroll curve values]
```

## Facts found

| Item | Fact |
|---|---|
| Templates now | `js/data/missions.js` (`G.MissionDefs`) holds 9 daily and 4 weekly templates. |
| Draw now | `js/systems/progress.js` (`G.Progress.ensure`) draws 3 dailies and 2 weeklies from a seed of `G.Ranking.periodIds()` (`js/net/ranking.js`) and `save.created`. |
| Events now | `kill` (`enemy.js`), `runEnd` (`game.js:615`), `item` (`game.js:934`), `chest` (`world.js:537`), `missionDone` (`G.Progress.claim`) |
| Boss flag | `kill` sends `boss` true only for an enemy that `js/entities/boss-ai.js` makes. |
| Account stats (saved) | `runs`, `totalKills`, `bestTime`, `bestLevel`, `evolutions`, `shinies`, `elites`, `coinsEarned`, `bossesTotal`, `biggestHit`, `itemsFound{id}`, `evoMoves{id}` |
| Run stats (`G.RunStats`, not saved) | For each member: `kills`, `bestHit`, `superDamage`, `dotDamage`, `taken`, `healed`, `faints`, `downTime`, `statuses{kind}`. For the run: `elites`, `items`, `shinies`, Region Best (loop and gyms cleared). |
| Not tracked now | Catches, Silver earned or spent, bond levels, EVs, run shop purchases. Each one needs a new event before it can be a mission. |
| Account storage | The save holds `coins` only. There is no account item bag. |
| Achievements now | `js/data/achievements.js` holds 30 achievements. Each one has a medal (bronze, silver or gold), a coin prize, and in some cases a title. The game gives them automatically. `G.Progress.titles` reads the titles. |
| Silver | Silver is an in-run currency (the TR shop and the Move Trainer). |

## Settled answers

| ID | Topic | Answer | Tag |
|---|---|---|---|
| M1 | Purpose | The missions MUST steer the player to vary play. They MUST also give a steady PokeCoin income for each session. | `[Approved]` |
| M2 | Reset model | A count of runs starts each new set. The real-world clock MUST NOT start a new set. | `[Approved]` |
| M3 | Reroll cost | A reroll costs PokeCoins. The cost goes up one step for each reroll. Each claim lowers the cost by one step. The cost MUST NOT go below its base. | `[Approved]` |
| M4 | Tiers | Three tiers. Working names: `Single-Run Missions` (was `Fast`), `Multi-Run Missions` (was `Long`), `Achievements`. | `[Approved]` (names `[Proposed]`) |
| M5 | Prizes | PokeCoins and items. Items are mostly for the `Achievements` tier, and they are only end-game items. Until #163 or #165 makes an account bag, each prize is PokeCoins. | `[Approved]` |
| M6 | Claim | The player claims each prize by hand in the Missions screen. | `[Approved]` |
| M7 | Pool | Each telemetry value that the game tracks MAY become a mission. All seven families go in: gyms, catches, Silver, evolutions, bonds, EVs and the run shops. More families MAY come later. | `[Approved]` |
| M8 | Old templates | All 13 templates retire (`kill`, `killType`, `survive`, `level`, `boss`, `chest`, `coins`, `playType`, `item`, `wkill`, `wboss`, `wsurvive`, `wdaily`). | `[Approved]` |
| M9 | Boss | A "boss" is a gym leader only. Because of M8, this rule applies to the new gym templates. | `[Approved]` |
| M10 | Achievements | The 30 current achievements retire. The new `Achievements` tier is the only achievement list. It MAY take ideas from the 30. | `[Approved]` |
| M11 | Run that counts | Only a run that reaches a minimum advances the reset count. A short quit MUST NOT count. | `[Approved]` |
| M12 | At the reset | The new set replaces each unfinished mission. Its progress is lost. Thus the screen MUST show the runs left before the reset. | `[Approved]` |
| M13 | Reroll scope | The player MAY reroll a `Single-Run` or a `Multi-Run` mission. The player MUST NOT reroll an `Achievements` entry. | `[Approved]` |
| M14 | Progress scope | A `Single-Run` mission counts inside one run. A `Multi-Run` mission counts across runs. | `[Approved]` |
| M15 | Goal kinds | Count goals, constraint goals (for example "clear gym 2 with no faints"), build goals (for example "a team of 3 Water types") and record goals (for example "beat your best level"). | `[Approved]` |

## Rulings from the session

| ID | Ruling | Tag |
|---|---|---|
| R1 | If a clock stays, a local source replaces `G.Ranking.periodIds`. M2 removes the clock, so this ruling has no work now. The rework MUST NOT read `js/net/`. | `[Proposed]` |
| R2 | An old save that holds removed templates gets a new set. Because of M8, each old mission goes. | `[Proposed]` |
| R3 | The mission text is English only, and it has no `lang-en.js` entry. Numbers use `toLocaleString('en')`. | `[Proposed]` |
| R4 | Before the goal values, the agent measures the level, the time and the kills at the end of a run with a headless run. | `[Proposed]` |
| R5 | Each new family gets a `G.Progress.event` call at its source in game code. | `[Proposed]` |
| R6 | The run count and the reroll cost state are new save fields. The code MUST null-check each one and give it a default for old saves. | `[Proposed]` |

## Open branches

The frontier was not empty when the session stopped. These branches need answers before a build plan.

| ID | Branch | Open question | Tag |
|---|---|---|---|
| O1 | Slices | How many slices does the rework need, and in which order (events, tiers, achievements, screen)? | `[Open]` |
| O2 | Retirement of the 30 | Old saves hold earned achievements, medals and titles. Do the titles stay on the profile, or do they go? | `[Open]` |
| O3 | Run minimum | Is the minimum a time or the first gym? What is the value? | `[Open]` |
| O4 | Reset counts | After how many runs does each tier reset? How many missions does each tier hold (now 3 and 2)? | `[Open]` |
| O5 | Finished at the reset | M12 covers an unfinished mission. Does a finished mission that the player did not claim stay, or go? | `[Open]` |
| O6 | Reroll curve | Do the two tiers share one curve, or does each tier have its own? What are the base, the step and the cap? | `[Open]` |
| O7 | In-run visibility | Constraint goals can fail inside a run. Do the HUD or the pause menu show the active `Single-Run` missions? | `[Open]` |
| O8 | Record goals | Is "beat your best" a `Single-Run` template, a `Multi-Run` template or an `Achievements` entry? | `[Open]` |
| O9 | `Achievements` shape | A fixed list or tiered chains (catch 10, 50, 100)? Medals and titles or not? All visible, or unlocked in steps? | `[Open]` |
| O10 | Tier names | Jess approves or changes the names of M4. Then they go in docs/specs/glossary.md. | `[Open]` |
| O11 | Values | The goal values and the prize values wait for R4 and for the economy work of #131 and #97. | `[Open]` |
| O12 | Item prizes | Which `Achievements` entries pay PokeCoins now, and which wait for the bag of #163 or #165? | `[Open]` |
| O13 | New telemetry | Which families beyond the seven of M7 come in the first version? | `[Open]` |

## Where each item goes

| Item | Home |
|---|---|
| The move of #254 out of the slice, and M1 to M15 | Decision 2026-12-08-254-missions-rework-own-branch |
| The open branches O1 to O13 | The body of #254, and a later grilling session |
| The tier names (O10) | docs/specs/glossary.md, after Jess approves them |
| The goal, prize and reroll values (O6, O11) | docs/specs/balance.md, after R4 |
