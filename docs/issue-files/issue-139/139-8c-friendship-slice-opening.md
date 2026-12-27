# #139 8c: friendship and fatigue, slice opening (draft 2026-11-29)

Status: agreed 2026-11-29. D1 to D8 and R1 to R7 ruled by Jess (decision 2026-11-29-139-8c-opening-rulings), feat
lines grilled (decision 2026-11-29-139-8c-feat-lines). F14 moved to #181 (decision 2026-11-30-139-8c-part-5-split). Goal, done and test (F1 to F14) agreed. Next: the build plan.
Rules it builds on: decision 2026-11-29-139-8c-friendship-fatigue-model (the formula, fatigue, items, bars), spec
section 6 (docs/AI Outputs/Issue-128/Acquisition v2 - Spec.txt), decision 2026-11-21-139-candy-opening-rulings D8
(friendship lines take no candy), decision 2026-11-29-139-8b-evolve-rulings (the Evolve button, tooltip, ready mark).
Grilling record: 139 - Friendship Formula.md (this folder).

## Where 8c sits

```mermaid
flowchart LR
  B["8b Evolve button<br/>(built)"] --> C["8c friendship + fatigue<br/>this slice"]
  RS["#91 Run Stats<br/>(field s, fainted s, faints per slot)"] --> C
  C --> L["#177 Luxury Ball<br/>(1.5x gains)"]
  C --> F["#161 fatigue stub<br/>(closes)"]
  X["in-run flags + ready toast<br/>(in 8c, D3; part 4)"] --> C
  C -.-> T["time lines wait<br/>#101 day and night"]
```

## What exists today
- Copies carry friendship (`h`, defaulting to the species' base friendship from G.SpeciesTraits). Nothing changes it.
- No fatigue field, no record of the ball a copy was caught in.
- G.RunStats keeps faints and fainted seconds per slot; G.DpsHistory.fieldSeconds gives field seconds per slot.
- 19 friendship routes in G.EvolutionData, all `later: 'friendship'` today. Six also need a time of day in mainline
  (Espeon day, Umbreon night, Roselia day, Chimecho night, Lucario day, Frosmoth night); Sylveon also needs a Fairy
  move. The generated table drops those extras today (both just read "friendship").
- Evolution items sell in the Main Menu Shop's Team Items tab.

## Goal (draft, after D3)
Each copy's friendship and fatigue change at the end of every run by the approved formula, and the run sets the copy's
in-run evolution flags (move, party, feats). Friendship and flag evolutions open when met, a main-menu toast names
each copy that became ready, and the three fatigue items lower fatigue from the Items Bag.

## Done when (draft)
1. The 8c end-goal test passes inside node tools/check.js, mutants killed.
2. Jess feel-tests: a run moves friendship and fatigue on the bars and the run-end screen shows the change, a box copy
   recovers, a fatigue item cuts fatigue, a friendship copy and a flag copy evolve, the ready toast shows, the down
   arrow follows an exhausted copy across screens.
3. Updated: #139 comment, #161 closed, spec section 6, BALANCE.md (prices, rates), GLOSSARY if a term lands,
   changelog line.

## End-goal test (relations, per docs/TEST-FIRST.md)

| # | Check | Relation |
|---|---|---|
| F1 | Run-end change | equals the formula for the copy's field, bench and fainted minutes, faints and run-start fatigue; whole number; result clamped 0 to 255 |
| F2 | Direction | more alive minutes never lower the result; one more faint never raises it |
| F3 | Start fatigue | the change uses fatigue at run start, not the fatigue the run just added |
| F4 | Same for every end | win, loss and quit give the same change for the same minutes |
| F5 | Fatigue on the team | + 0.4% per field minute, + 0.2% per bench minute, 0 while fainted, capped at 100% |
| F6 | Fatigue off the team | every owned copy not on the run's team drops 0.4% per run minute, floored at 0 |
| F7 | Items | each cuts its share of current fatigue (20, 30, 50%), spends one, never reaches 0 from above 0 |
| F8 | Friendship evolve | Evolve is offered exactly when friendship reaches the route's threshold (160; 220 Pichu, Swadloon), with no candy; the greyed tooltip names friendship and the points missing; the D1 time lines and Sylveon stay "later" on friendship alone |
| F9 | Display | REVISED 2026-11-30 (team-menu-v2 mockup): friendship shows as 8 binary hearts, no threshold tick; the full row is in 139 - 8c Build Plan Part 3.md. Was: friendship bar fill = friendship / 255 with a tick at the threshold; fatigue bar tick at 80%; the down arrow shows exactly when fatigue is 80% or more, on every portrait of that copy (D8) |
| F10 | Caught in | a new catch records the ball used; the field survives evolving and save round trips |
| F11 | Missing fields | a copy without fatigue, flags or caught in loads with safe defaults (D5: no old saves to keep) |
| F12 | Flags | a flag sets exactly when its condition happens in a run (R2, R3, feats; the bench counts; a quit keeps it), stays set for life (saved as the species it unlocks), survives evolving to the next stage only where it applies |
| F13 | Ready toast | REVISED 2026-11-30 (decision 2026-11-30-139-8c-part-4-rulings): after a run end, one toast per copy, one after another, names exactly the copies that went from not ready to ready (R5) |
| F14 | Run-end screen | MOVED 2026-11-30 to #181 (decision 2026-11-30-139-8c-part-5-split), not checked in 8c. Was: shows each team Pokemon's friendship and fatigue change, equal to the saved change (D6) |

## Assumptions (say if any is wrong)
- Minutes come from the run clock Run Stats already uses, so paused time does not count.
- Bench minutes = the run's minutes on the team minus field minutes minus fainted minutes.
- A copy that joins mid-run counts from when it joined. A copy caught in that run starts at fatigue 0 and its base
  friendship, and changes at that run's end.
- "Sits out" means every owned copy not on the run's team; it recovers for the whole run's length.
- Closing the tab mid-run is not a run end: nothing changes.
- A fatigue item is refused at 0% fatigue (nothing to cut).
- The Luxury Ball multiplier is not built here; only the caught-in field (decision).

## Round 2 (open, from D3)
Time lines (pure time and the D1 friendship ones) stay with #101, since no day and night cycle exists to set the flag.

The in-run flag lines in the game (pokeapi newest rows, after the generator's regional-form filter):

| kind | lines |
|---|---|
| move | Tangela, Yanma, Piloswine (Ancient Power); Steenee (Stomp); Poipole (Dragon Pulse); Sylveon (a Fairy move, D2); Lickitung (Rollout), Aipom (Double Hit), Girafarig (Twin Beam), Dunsparce (Hyper Drill), Bonsly and Mime Jr. (Mimic), Clobbopus (Taunt), Dipplin (Dragon Cheer), all imported in #141 |
| party | Mantyke (a Remoraid on the team), Pancham (a Dark type on the team, plus OOR 32) |
| feat | Primeape (Rage Fist 20 times), Stantler (Psyshield Bash 20 times, agile style), Inkay (device upside down, OOR 30), Sliggoo (rain, OOR 50), Pawmo (1,000 steps), Tandemaus (level up in battle, 25), Finizen (multiplayer, 38), Meltan (400 Meltan candies), Milcery (spin with a sweet; spec N open) |

Ruled by Jess 2026-11-29 (same decision file):
- R1. Moot: #141 imported every move. Any flag whose condition is not built yet is stubbed (stays "later").
- R2. The move flag sets when the move is in the copy's run moveset at any moment of a run.
- R3. The party flag sets when both are on the team at any moment of a run.
- R4. Feat lines grilled 2026-11-29: decision 2026-11-29-139-8c-feat-lines (spec section 6 "in-run feats").
- R5. One popup lists every newly ready copy. REVISED 2026-11-30: a toast per copy, one after another (decision
  2026-11-30-139-8c-part-4-rulings). R3's team includes the bench; Alcremie is stubbed (same decision).
- R6. Starters and Lost Pokemon are in Poke Balls; rescues keep the ball from their own catch screen.
- R7. The Items Bag holds every item that can be used on or given to a Pokemon.

## Opening decisions (ruled 2026-11-29, decision 2026-11-29-139-8c-opening-rulings)
D1 wait for #101. D2 wait for the move flag. D3 in 8c. D4 the EXP Bag button becomes a bag menu (EXP Bag, Items
Bag), each opening its popup. D5 no old saves on this branch. D6 the run-end screen shows the change. D7 yes. D8 a
black down arrow at the portrait's bottom left, on every portrait of that copy.

The options as asked:
- D1. The six friendship-plus-time lines (Espeon, Umbreon, Roselia, Chimecho, Lucario, Frosmoth): drop the time, as
  the held-item lines did (Eevee then picks Espeon or Umbreon in the branch popup), or keep them waiting for #101.
- D2. Sylveon (friendship plus knowing a Fairy move): friendship alone, or wait for the "knows a move" flag.
- D3. The in-run flags (time, move, party, feats) and the main-menu "ready to evolve" popup from spec section 6: in
  8c, or their own slice.
- D4. Using a fatigue item on a copy: a button on the detail panel (like Level Up), a bag popup to drag from (like the
  EXP Bag), or both. And where they sell: the Team Items tab beside the evolution items, or elsewhere.
- D5. Caught in for copies that had no ball (old saves, starters, rescues, Lost Pokemon): left empty, or Poke Ball.
  And whether 8c shows the field anywhere.
- D6. Run-end feedback: does the run-end screen show each Pokemon's friendship and fatigue change, or only the
  detail panel bars.
- D7. Prices: start at 1,000 / 2,000 / 4,000 PokeCoins (still TUNE until #166), or other numbers.
- D8. The exhausted mark's look on the team slot.
