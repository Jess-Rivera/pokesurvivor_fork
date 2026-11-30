# 139 - Friendship formula (8c grilling, 2026-11-29, closed)

Canonical: decision 2026-11-29-139-8c-friendship-fatigue-model and Acquisition v2 spec section 6. This file is the
grilling record.
Simulation and charts: `node tools/friendship-sim.js` writes `139 - Friendship Charts.html` (this folder) and prints
the tables below. Change MODEL at the top of the script to try other numbers.

## Answers (Jess, 2026-11-29)
| # | Topic | Answer |
| --- | --- | --- |
| 1.1, 2.1 | Pace | [Approved] measured in minutes alive; 120+ field minutes for the common 90 points (R = 0.75) |
| 1.2, 2.2 | Bench | [Approved] a benched minute alive counts half a field minute (B = 0.5) |
| 1.3 | Gain shape | [Approved] flat per minute, no cap |
| 2.3 | Faint hit | [Approved] a flat 10 per faint |
| 2.4 | Fainted time | [Approved] loses at the bench rate (D = 0.5 of R), no cap |
| 1.6 | Run end | [Approved] win, loss and quit all apply the same |
| 1.7, 3.2, 3.3 | Luxury Ball | [Approved] 1.5x gains; 8c adds the "caught in" field, the multiplier waits for the ball |
| 2.5 | Exhausted | [Approved] from 80% the exhausted line (0.5 down to 0.1) replaces the linear cut |
| 2.6, 3.1 | Fatigue strength | [Approved] c = b = 0.5 |
| 3.4, 3.5 | Fatigue items | [Approved] Moomoo Milk 20%, Lava Cookie 30%, Old Gateau 50% of current fatigue, outside runs |
| 3.6 | Item prices | [Proposed] 1,000 / 2,000 / 4,000 PokeCoins in the Main Menu Shop, TUNE until #166 |
| 3.7 | Fatigue display | [Approved] a 0 to 100% bar under the friendship bar, a tick at 80%, an exhausted mark on the slot |
| 3.8 | Scope | [Approved] 8c builds friendship, fatigue and the items (closes #161) |
| (assumed) | Revive | [Approved] a revive ends fainted time |
| 2.7 | Fatigue build | [Approved] 0.4% per field minute, 0.2% per bench minute, 0 fainted; recovers 0.4% per minute of a run sat out |
| 1.8, 2.8 | Display | [Approved] tooltip plus a detail-panel bar 0 to 255 with a tick at the threshold, the number on hover |

## Facts from the data
- 19 friendship routes (G.EvolutionData `later: 'friendship'`). Base friendship (G.SpeciesTraits, field 4) on those
  lines: 140 (Chansey, Cleffa), 70 (most), 50 (Snom), 0 (Buneary, Type: Null). Points needed: 20 to 160.
- All species: base 70 for 645, 50 for 149, 35 for 73, 0 for 65; the rest are rare.
- The bench keeps ticking (COMBAT-RULES BENCH); one Pokemon is on the field at a time.
- The Luxury Ball is "Coming soon" (js/data/balls.js), and a copy does not record the ball that caught it.

## The formula
Applied once at run end with the fatigue the copy had at run start, rounded to a whole number, clamped 0 to 255.

```mermaid
flowchart LR
  F[field minutes alive] --> A[alive = field + 0.5 x bench]
  BN[bench minutes alive] --> A
  A --> GAIN["gain = 0.75 x alive x gainMult"]
  FT[fainted minutes] --> LOSS["loss = (0.375 x fainted + 10 x faints) x lossMult"]
  FC[faints] --> LOSS
  GAIN --> DELTA["change = gain - loss"]
  LOSS --> DELTA
  FAT[fatigue at run start] --> GM["gainMult: 1 - c x fatigue below 80%, then 0.5 to 0.1"]
  FAT --> LM["lossMult = 1 + b x fatigue"]
  GM --> GAIN
  LM --> LOSS
```

Fatigue after the run: + 0.4% per field minute + 0.2% per bench minute, capped at 100%. A run sat out: - 0.4% per
minute of that run, down to 0.

## Simulation (c = b = 0.5)
### Runs to evolve, team of 3, even field share, no faints
| line | 30 min back to back | 60 min back to back | 120 min back to back | 60 min, sits out 1 run each |
| --- | --- | --- | --- | --- |
| Chansey 140 to 160 | 2 | 1 | 1 | 1 |
| common 70 to 160 | 7 | 4 | 2 | 3 |
| Snom 50 to 160 | 9 | 5 | 2 | 4 |
| Pichu 70 to 220 | 18 | 9 | 3 | 5 |
| Buneary 0 to 160 | 23 | 12 | 4 | 6 |

Back to back, fatigue drags the short runs: 30 minute runs take 7 runs (210 min) where rested ones would need 6.

### One run, no fatigue: change
| run min | team | no faint | faints halfway | faints at 2 min |
| --- | --- | --- | --- | --- |
| 30 | 1 | 22.5 | -4.4 | -19.0 |
| 30 | 3 | 15.0 | -8.1 | -19.5 |
| 30 | 6 | 13.1 | -9.1 | -19.6 |
| 60 | 1 | 45.0 | 1.3 | -30.3 |
| 60 | 3 | 30.0 | -6.3 | -30.8 |
| 60 | 6 | 26.3 | -8.1 | -30.9 |
| 120 | 1 | 90.0 | 12.5 | -52.8 |
| 120 | 3 | 60.0 | -2.5 | -53.3 |
| 120 | 6 | 52.5 | -6.3 | -53.4 |

A copy that faints before about minute 38 of a 60 minute run (team of 3) ends the run lower than it started.

### Fatigue
Team of 3, 60 minute runs: +16% a run. Back to back it is exhausted (80%) after 5 runs and full after 7. Sitting
out one run after each keeps it at 0 (16% in, 24% out).
