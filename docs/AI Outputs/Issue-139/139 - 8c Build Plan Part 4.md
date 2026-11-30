# #139 8c build plan, part 4: in-run evolution flags and the ready toast (built 2026-11-30)

Opening: 139 - 8c Friendship Slice Opening.md (F12, F13, R1 to R5). Feats: decision 2026-11-29-139-8c-feat-lines.
Rules it extends: G.Evolution (js/systems/evolution.js), the generated G.EvolutionData (tools/evolutions_data.js).
Status: Q1 to Q5 answered 2026-11-30 (decision 2026-11-30-139-8c-part-4-rulings); Q6, Q7 answered and plan approved 2026-11-30: build.
Part 4 is the last 8c part: F14 moved to #181 (decision 2026-11-30-139-8c-part-5-split).

## Built 2026-11-30 (differences from the plan)
- No player.js hooks: the tracker reads every member's moves each frame (game.js evoFlagFrame), which already catches
  a move held for one moment, so the learn and replace spots stay untouched.
- The tracker is created empty (G.EvoFlags.create) and takes the team from each frame, bench included.
- F12 and F13 live in docs/proposals/evolve-harness.js (it already loads the evolution table, candy and items), not
  friendship-harness.js; friendship-mutate.js gained 11 part 4 mutants.
- The generator skips the form roll pokeapi puts on two flag lines (Maushold's family of three or four, Dudunsparce's
  segments): one species each here.
- Ready toasts are read after the keep-or-sell list closes, so a kept catch that is ready is named too. Each shows
  3 s; the catch toast shows 5 s first.
- The flag field is compact key `z` on the copy (G.Copies.addEvoFlag; read() gives evoFlags).
- Known, not fixed: `node tools/evolutions_data.js --check` reports the table out of date because it compares the
  unformatted output with the prettier-formatted file (check.js does not run it). Already so before part 4.

## What exists today
- 25 routes carry `later: 'move' | 'party' | 'feat'`; the generator keeps only the kind, not which move or partner.
- The run already knows everything a flag needs: each Player's `moves` (learned and replaced), the roster, swaps
  (game.js swapTo), the shared run level (pl.level), the weather (G.Weather, rain is one kind) and the active body's
  movement.
- G.Evolution.readyUids and readyText already exist (the Shop toast compares ready sets before and after a buy).
- Run end order (game.js endRun): catches settle, friendship settles, the save commits, the run-end screen shows, then
  back at the menu the keep-or-sell list or the "joined your Pokebox" toast.

## The flag lines in 8c

| From to | Flag condition (per run, any moment) | Built now? |
|---|---|---|
| Tangela, Yanma, Piloswine | Ancient Power in the copy's run moveset | yes |
| Steenee | Stomp in the run moveset | yes |
| Poipole | Dragon Pulse in the run moveset | yes |
| Lickitung, Aipom, Girafarig, Dunsparce, Bonsly, Mime Jr., Clobbopus, Dipplin | their move (Rollout, Double Hit, Twin Beam, Hyper Drill, Mimic x2, Taunt, Dragon Cheer) in the run moveset | yes |
| Eevee to Sylveon | a Fairy-type move in the run moveset (plus friendship 160, unchanged) | yes |
| Mantyke | a Remoraid on the run's team (bench counts) at the same moment | yes |
| Pancham (OOR 32) | another Dark-type Pokemon on the run's team (bench counts) | yes |
| Inkay (OOR 30) | none: the feat is dropped, OOR 30 alone (the route loses its `later`) | yes |
| Sliggoo (OOR 50) | Sliggoo on the field while it rains | yes |
| Pawmo | 3 minutes moving on the field in one run (TUNE) | yes |
| Tandemaus (OOR 25) | on the team (bench counts) when the run level reaches 25 | yes |
| Finizen (OOR 38) | swapped off the field and back on in one run | yes |
| Primeape, Stantler | Rage Fist / Psyshield Bash 20 uses in one run | stub until #178 |
| Milcery | circling 5 s with a Strawberry Sweet (decision feat-lines) | stub until Jess's inventory work (Q2) |
| Meltan, Feebas (Beauty row) | none | stub (ruled) |

## How it flows

```mermaid
flowchart LR
  S["Run start<br/>team copies known"] --> T["G.EvoFlags tracker<br/>(run state only)"]
  L["move learned or replaced"] --> T
  W["each frame: field body, weather,<br/>movement, run level, team"] --> T
  SW["swap off / swap on"] --> T
  T --> E["endRun: flags written<br/>to the copies"]
  E --> F["friendship settles"]
  F --> R["ready set after vs before<br/>= newly ready copies"]
  R --> C["save commits"]
  C --> O["run-end screen"] --> K["menu: keep-or-sell or toast"] --> P["'Name is ready to evolve!' toast"]
```

- A flag is saved on the copy as the species it unlocks (the route's `to`). It stays for life. After evolving, it is
  kept but matches no route of the new species, so it only applies where it applies (F12) with no clearing rule.
- A quit keeps the run's flags, as friendship does (Q1).
- The ready toast compares G.Evolution.readyUids before the run's flags and friendship are written with after. A copy
  caught this run counts as "not ready before" (it did not exist), so a catch that is ready at once is listed.

## What changes, file by file

| File | Change |
|---|---|
| tools/evolutions_data.js | Emits the condition instead of only the kind: `needs` on a route names the move, the move type, the partner species, the partner type or the feat id (a small feat table keyed by species, since pokeapi's feat columns do not fit the adapted rules). Inkay's route loses its `later`. Rage Fist, Psyshield Bash, Milcery, Meltan and Feebas keep `later: 'feat'`. |
| js/data/evolutions.js | Regenerated (header comment names `needs`). |
| js/systems/evo-flags.js (new) | G.EvoFlags: TUNE (Pawmot 180 s moving, Maushold run level 25); a per-run tracker started from the team's copies; hooks for move learned, swap off and on, and a per-frame step (field body, weather, movement, run level, team); `settle(save)` writes the run's flags to the copies; `flagText(route)` gives the greyed tooltip line per condition. Pure rules, no UI. About 150 lines. |
| js/core (G.Copies) | Copies gain `flags` (a list of species ids), missing means empty (F11, D5); a setter adds one, no duplicates. |
| js/systems/evolution.js | missingFor reads a route's `needs`: met when the copy's flags hold `to`; else one plain line (below). LATER loses move and party (no route uses them now); feat stays for the stubs. |
| js/game.js | Starts the tracker with the run, calls its hooks at a learn, at swapTo and in the frame step, and in endRun takes the ready set, settles flags, then friendship, then the newly ready list passed to the after-run step. About +12 lines (1674 now). |
| js/entities/player.js | The learn and replace spots tell the tracker (one line each), so a move held for a moment counts (R2). |
| game.js after-run step | After the keep-or-sell list or the catch toast: G.UI.toast "<Name> is ready to evolve!" (nickname if set) for the newly ready copies (Q3; several at once: Q6, order with the catch toast: Q7). No new UI file. |
| dev.html, js/main.js NEED | evo-flags.js in the script list after evolution.js. |
| js/data/changelog.js | One line: in-run evolution conditions and the ready toast. |

Greyed Evolve tooltip lines (approved by Jess 2026-11-30, Q5):
- move: "Needs Ancient Power in its moveset during a run"; Sylveon: "Needs a Fairy-type move in its moveset during a run"
- party: "Needs a Remoraid on the team during a run" / "Needs a Dark-type teammate during a run"
- Goodra: "Needs to be on the field in the rain during a run"; Pawmot: "Needs 3 minutes of moving on the field in one run"
- Maushold: "Needs to be on the team when the run reaches level 25"; Palafin: "Needs to be swapped out and back in during a run"
- The OOR level line still shows beside it where the route has one.

## Plan check

| Part | Reuses | New, and why | Where it lives |
|---|---|---|---|
| Conditions data | the generator, pokeapi columns | `needs` on a route: the kind alone cannot say which move | tools/evolutions_data.js |
| Flag tracking | Player.moves, G.Weather, swapTo, pl.level, roster | one tracker: game.js is already 1674 lines, and every condition is the same "seen in a run" shape | G.EvoFlags |
| Flag storage | G.Copies field pattern (friendship, fatigue) | `flags` | G.Copies |
| Ready check | G.Evolution.readyUids, G.UI.toast | the toast text only | game.js after-run step |

- Not built: Rage Fist and Psyshield Bash counts (#178), Alcremie (Jess's inventory work), the run-end screen's changes (F14, moved to #181), time lines (#101).
- Touched-code cleanups: none planned.

## Tests first (written before the build)
- docs/proposals/friendship-harness.js F12: each built condition sets its flag exactly when met and not one frame or
  one second short (Pawmot 179.9 s no, 180 s yes; Tandemaus on the bench at run level 25 yes, 24 no; a Remoraid on the bench counts); a move held for one moment
  counts; a flag set in a quit run stays; a flag set in one run is still there after the next and after a save round trip; a flag on the evolved
  species matches no route; a copy without `flags` loads as none. Mutants: the 180 s and level 25 lines flipped, the bench left out, the
  partner check reading the copy itself, the flag not saved.
- F13 (now a toast): a run that sets a flag and a run that lifts friendship past 160 each list that copy once; an already-ready copy
  and an unchanged one are not listed; a ready new catch is listed.
- tools/smoke-evolve.js: a copy with its flag shows Evolve enabled; without it the greyed tooltip shows the line above;
  the toast reads "<Name> is ready to evolve!" after a scripted run end.

## Answered (Jess, 2026-11-30)
- Q1. A quit keeps the run's flags, as friendship does.
- Q2. Alcremie is stubbed like Primeape and Stantler; it needs Jess's planned inventory work.
- Q3. No popup: a toast, "<Name> is ready to evolve!".
- Q4. "On the team" includes the bench.
- Q5. Tooltip lines approved.

- Q6. Several copies ready at once: one toast after another.
- Q7. The ready toasts come after the catch toast (or after the keep-or-sell list closes).
- Plan approved: build. Standing-permission agents where they save context.
