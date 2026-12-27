---
title: "Acquisition: no gacha; catch Stage 1s in runs, evolve by candy, legendaries by loop clear (Jess)"
date: 2026-11-12
issues: []
area: items
canonical: "docs/issue-files/issue-128/acquisition-v2-spec.txt (history: acquisition-v1-catch-candy-legendaries.txt)"
---
# 2026-11-12, Acquisition: no gacha; catch Stage 1s in runs, evolve by candy, legendaries by loop clear (Jess)

Direction: the gacha goes. Luck should not hand out an end-game mon and make starters useless; the game is moving toward a horde ARPG with Pokemon investment and meta progression.
- Tier 1, in run: a rare "[Stage 1] needs help!" event with an arrow; beat its UberElite under X seconds to earn a catch phase; throw Poke Balls from a Pokeball Belt (1 per run at the start, more via meta progression); each failure raises a Flee meter until it runs.
- Tier 2, meta: only evolution gets past Stage 1. Gym Leaders drop Exp Candy; candy levels a copy permanently toward evolution. Runs still start at level 1.
- Tier 3: legendaries via Loop 6 and the Legendary Boss (docs/specs/progression/endgame.md, unchanged).
- Belt (replaces the earlier A11 ruling, same day): new accounts start with a 6-ball belt; balls are consumed per throw and restocked between runs. A miss does not end the event; the Flee meter does.
- B4: meta progression upgrades belt size and ball quality.
- A12 (reopened same day): our own catch equation replaces the mainline formula: the BST ladder combined with the star tier (E3 in the map); time left on the UberElite clock still raises the odds.
- Flee (replaces B3, same day): the Flee meter is keyed to the rescued mon's nature. Easy-sounding natures (Bold, Calm, Lax) allow more misses, hard-sounding ones (Timid, Careful) fewer, the rest a default.
- A2: gacha tickets (x1 "Pokeball", x10 "Master Ball") are retired.
- C1: former ticket payouts give coins; coins pay for restocking balls.
- C3: flee floor is 1 miss.
- C4: belt size stays an upgrade; a run has more than one catch event, scaling with run time.
- A5: strong Stage 1s that never evolve (Snorlax, Lapras, UBs, Paradoxes) are catchable, gated by the catch equation (the 4 star band).
- A10: the permanent candy level is an evolution meter only, no stats.
- N1: the agent's nature buckets stand for now. Speed natures being the hardest to catch is intended (natures move speed via G.Stats.speedToPx, a big early edge).
- N3: the event toast names the nature ("A Timid Dratini needs help!").
- Cadence: every minute the game rolls for a rescue event; each failed roll adds a little to the next.
- EV1: 4% base chance per minute roll, +4% per failed roll, reset after an event (about 1.38 per 10 minutes).
- EV2: the roll keeps going during gyms, elites and other events; a missed rescue is gone.
- EV6: a rescue stays up 60 s.
- EV3: both the rescue event and the Lost Pokemon event recruit Pokemon (Lost Pokemon gains a recruit payout).
- L1: delivering a Lost Pokemon gives a chance to recruit (already built as a 1 in 5 grant in events.js).
- L2: the Lost Pokemon pool is Stage 1 species that have an evolution, from any region (not filtered by the run's region, on purpose).
- EV5: rescue events keep firing when the belt is empty.
- A4: babies count as Stage 1 (Pichu recruitable, Pikachu only by evolving). Sets both the rescue and the Lost pools.
- L1b: the Lost recruit chance is 20% times a star multiplier.
- L1c: Lost recruit chance 20% / 12% / 6% for 1 / 2 / 3 star.
- EV5b: winning a rescue with an empty belt gives the UberElite's drops only.
- A6 direction: every evolution keeps its mainline requirement on top of candy. Stones drop from gyms; friendship = time on the roster in a run; trade has no answer yet (multiplayer is deferred).
- T1 (revised same day): trade evolutions work two ways: a Link Cable (one-time-use item bought in the main menu Shop) or a real trade once multiplayer exists.
- T6: evolution happens in the Team Menu.
- T4: in-run requirements are a true/false flag on the copy; the main menu shows a "ready to evolve" popup.
- T2: time of day comes from a new day/night cycle on run time, each run starting at a random point; the day/night flag needs the mon to be the active Pokemon. Day/night is parked for its own design.
- LC1: trade evolutions that need a held item need the Link Cable and the held item.
- T3b: the 8 moves that move-gated evolutions need and the game lacks (Mimic, Double Hit, Rollout, Taunt, Barb Barrage, Twin Beam, Hyper Drill, Dragon Cheer) get added. That is a move import with its own build plan.
- T5: friendship is minutes on the roster within one run.
- T5b: friendship minutes are set per species (values deferred).
- T5c: being one of the team members for the run counts (not active-only).
- EI: evolution stones drop from gyms; trade held items are bought in the Shop.
- T3: "knows a move" means the move is in that copy's run moveset (an in-run flag).
- LC2: Karrablast evolves to Escavalier with the Link Cable alone; Accelgor waits until Shelmet is in the game.
- T7: the agent's one-off proposals for Shedinja, Kingambit, Alcremie and Gholdengo are accepted, with four rule details open (R1 to R4 in the map; R3: the Kingambit rule cannot happen as written because elites never repeat a species in a run).
- Accelgor (2026-11-13, Shelmet has no sprites): Karrablast + Link Cable + Shed Shell (a new Shop item) evolves to Accelgor.
- Kingambit (2026-11-13, replaces R3): one Bisharp elite defeated while Bisharp is on the team.
- Gholdengo (2026-11-13): a catchable Stage 1 in the rescue pool (4 star band), not in the Lost pool. Revisit if Gimmighoul gets SpriteCollab sprites (then Gimmighoul + candy + Gimmighoul Coins from the treasure imp).
- R5 (2026-11-13): species whose pre-evolution is not in the game count as Stage 1 for the rescue pool (Gholdengo only today).
- R6 (2026-11-13): when Bisharp is on the team in an Unova-or-later run, the run's first elite is a Bisharp, using Bisharp's own band (T4). Today's elite cadence never lands in Bisharp's band otherwise.
- R1 (2026-11-13): evolving Nincada also makes a Shedinja copy; a full Pokebox blocks the evolution until there is room.
- A7 (2026-11-13): at a branching evolution the requirements decide the branch; using an item counts as choosing it.
- R4: Alcremie's circling time is set in playtest.
- SH2 (2026-11-13): the Shedinja uses up a Poke Ball from stock.
- SH3 (2026-11-13): Wonder Guard gets built (only super-effective hits damage Shedinja), as its own combat-rule build plan.
- A7a (2026-11-13): when two or more branches qualify, the player picks among them.
- WG1 (2026-11-13): indirect damage (burn, poison, traps, hazards, recoil) goes through Wonder Guard.
- WG3 (2026-11-13): Shedinja has a fixed 1 HP (a per-species exception to the G.Stats HP formula).
- SH4 (2026-11-13): no Poke Ball in stock blocks the Nincada evolution, like a full box.
- WG2 (2026-11-13): untyped direct hits are blocked by Wonder Guard.
- WG4 (2026-11-13): gym leaders follow the same Wonder Guard rule (no boss exception). Lt. Surge and Erika have no move that can hit a Shedinja.
- F2b (2026-11-13): HP upgrades on Shedinja show greyed out, marked "no effect".
- WG6 (2026-11-13, per Bulbapedia): status moves land on a Wonder Guard Shedinja.
- WG1 extended (2026-11-13, per Bulbapedia): confusion and weather damage also go through. The game's sandstorm and snow damage already hit Bug/Ghost, so weather faints a Shedinja.
- WG5 (2026-11-13): the riders of a hit Wonder Guard blocks still roll (unlike mainline). Type-immune (x0) hits keep the slice 4 rule: no riders.
- WG7 (2026-11-13): accepted that Lt. Surge and Erika have no damaging move that can hit Shedinja; no roster change.
- SH1 (2026-11-13): Shedinja copies Nincada's IVs, nature and EVs.
- A7b (2026-11-13): Perrserker and Clodsire are left out until regional forms exist (unobtainable for now).
- A7c (2026-11-13): Black Augurite, the three apples and the two armors are sold in the Shop (classic stones stay gym drops).
- A8 (2026-11-13): evolutions added in a later gen are always allowed, in any region.
- A9 (2026-11-13): candy cost follows the mainline XP curve per species (median line 33,084 XP; Dragonite 207,968).
- Candy sizes (2026-11-13): the mainline five, XS 100, S 800, M 3,000, L 10,000, XL 30,000 XP.
- Exp Candy drop amounts (CD1 to CD4) are PARKED (2026-11-13); design focus is acquisition only.
- A13 (2026-11-13): a rescue offers only the region's own gen (Kanto = Gen 1, Johto = Gen 2 ...).
- A1 (2026-11-13): the gacha is removed entirely (banners, pulls, pity).
- New save (2026-11-13): the acquisition rework ships with a new save, no migration (settles A3 and C2). A one-off owner exception to CLAUDE.md "Save-data migration safety", like docs/decisions/2026-11-03-pokebox-is-a-clean-save-checkpoint.md.
- NS1, NS2, NS4 (2026-11-13): nothing carries over; the old save is kept in the browser as a backup with a notice; a save version bump detects it (same pattern as the Pokebox reset in js/core/db.js).
- A13b (2026-11-13): a rescue picks its species weighted by star (1 star most common); weights to set.
- UberElite time limit (2026-11-13): set in playtest, starting at 60 s.
- NS3 (2026-11-13): a new save picks a region and gets all 3 of its starters, plus coins set in the economy pass.
- W1 (2026-11-13): rescue star weights 8 / 4 / 2 / 1 (a Kanto run offers a 4 star about 1 time in 20).
- NS3b (2026-11-13): the starter pick offers all 9 regions' trios.
- NS3c (2026-11-13): starters stay in the rescue pool.
- Hover filter (2026-11-13): dropped; floating species can be Lost Pokemon (pool 267 to 309; 324 on 2026-11-21, #138 D8). How floaters escort: decision
  2026-11-21-138-floater-escort-hover-and-water-spots.
- EV4 (2026-11-13): no cap on rescues per run.
- L3 (2026-11-13): the Lost Pokemon's nature shows on its toast.
- A15 (2026-11-13): the 4 Paradoxes and the 21 mythicals are left out (no acquisition route for now).
- Ball tiers (2026-11-13): once Great or Ultra unlocks, the belt is mixed; the player picks which ball to throw each time.
- MB1 (2026-11-13): belt size is one shared count (6 slots to start, any mix of tiers).
- MB4 (2026-11-13): the game pauses during the catch phase; the run clock, the rescue roll and timed effects stop with it.
- MB5 (2026-11-13): Great and Ultra each unlock by a one-time Shop purchase, then restock like Poke Balls.
- MB2 (2026-11-13): a ball is picked by clicking the belt strip or by a number key per tier.
- MB3 (2026-11-13): the catch opens with the best stocked ball selected.
- A14 shinies PARKED (2026-11-13), to be decided with the endgame.md shiny tiers.
- Full Pokebox (2026-11-13): a catch or recruit with no free place waits in a temporary slot for the rest of the run; at the main menu a prompt asks to make space, and anything not placed is sold.
- Held catches (2026-11-13, replaces the full-box-only temp slot): every catch and recruit of a run is held until the run ends. A fall or a crash keeps them; a quit (End Run, sign out) loses them all. At the main menu they join the Pokebox; if there is not room, one list asks keep or sell, and the rest are sold. Open: other run endings (FB4), End Run counting as a quit (FB5), showing held catches mid-run (FB6).
Design is complete. Still open are numbers only: flee values, the odds ceiling, the UberElite time limit, Alcremie's time (playtest); ball, belt, unlock, Link Cable and item prices, starting coins (economy pass); plus build-plan details (Shop tab, Metal Coat and Razor Claw sources, floater escort, pause side effects, settings reset). Not built. Parked: shinies, Exp Candy drops, region type maps, day/night (#101).

Canonical: docs/issue-files/issue-128/acquisition-v2-spec.txt (history: acquisition-v1-catch-candy-legendaries.txt)
