# BOSS-AUTHORING, how to write a gym or Elite Four encounter (DRAFT schema, 2026-10-19)

- **Role:** Authoring format and validation for writing a gym or Elite Four encounter.
- **Owns:** The authoring template and which fields the game derives.
- **Does not own:** Roster contents (docs/specs/gyms/gym-rosters.md); progression and encounter rules (docs/specs/progression/boss-rework.md); combat rules (docs/specs/moves/combat-rules.md).
- **Status home:** STATE.md.
- **Implemented for Brock:** the schema is implemented for Kanto gym 1, Brock (js/data/gyms.js); other gyms and the Elite Four are not authored in game data yet.
- **Last reconciled:** not yet

This is the human-friendly form you fill in. Claude turns it into game data later (js/data/gyms.js, propose-first since it is game data).
Design background: docs/specs/progression/boss-rework.md sections 3, 3a and 4. Built so far (2026-10-22): Kanto gym 1, Brock, with the full six-slot roster in js/data/gyms.js (slots 2 to 6 have provisional moves). Roster design for every gym and Elite Four member: docs/specs/gyms/gym-rosters.md.

## What you author and what the game derives

You author (per encounter):
- who the leader is, the arena type, the badge name
- the ordered list of signature Pokemon
- for each signature: species, stance, and 1 to 4 catalog moves with optional hints
- Elite Four only: the hard-set level

The game derives (never type these):
- Level: a gym is run-time level + 4, locked when its gate spawns and shown on the gate. An Elite Four member uses the level you write.
- HP: species HP at that level times the tier HP multiplier (set by the 20 to 30 s time-to-kill target).
- Damage: the move's Power and category, the species Attack or Sp. Atk at that level, the player's defense, the type chart, times the tier power multiplier. A playerEntity leader uses the player's attack formula instead (IVs, EVs, nature, Vitamins, items), with no power multiplier (entity model slice 6).
- Size: from the tier table (sized up, 0.5 steps).
- Cooldowns and telegraph timing: from the catalog and the kind's boss form (docs/specs/progression/boss-rework.md 3a).
- The badge package (boost, guaranteed item, guaranteed level, a Bond, and the full revive for gym leaders only) comes from the tier table. Override only if you want a specific badge to differ.

## Encounter fields

| Field | Values | Notes |
|---|---|---|
| id | short slug, for example kanto-gym-1 | unique, used by save data and logs |
| kind | gym, elite4 | champion can be added later |
| leader | display name | for example Brock |
| arena | a type name | picks the arena tint, for example rock |
| badge | display name | gyms and Elite Four both give the package |
| level | a number | ELITE FOUR ONLY, hard-set. Leave out for gyms. |
| boost | stat and percent | optional override of the badge's run boost |
| cards | { loop: { card: stacks } }, see Cards | optional; the leader's cards gained per loop, held by every mon the gym fields |
| signatures | ordered list, 1 to 6 | order matters: loop N fields the first N at once (G.Gyms.lineup) |
| playerEntity | true, or leave out | entity model slice 5: the leader is a G.GymLeader, following the player's rules. Needs hpMult. Unlocks team cards, the build keys and items (slice 6). Misty only so far. |
| hpMult | { loop: number }, loop 1 required with playerEntity | multiplies the player HP formula; a loop with no entry keeps the last earlier one. Set per gym (Misty 25, TUNE by feel). |
| restrictions | { tells, healLimit, enrage, statusCut, ccWindow, autoShake, hitIframes, firstWait, wildStatusDivisor }, optional | default allow. tells: false removes wind-ups. healLimit: self heals per fight, a whole number from 0 (default: the loop number). For a playerEntity gym (slice 6; with none authored the leader follows your rule): enrage true or false (default off), statusCut in (0, 1] (freeze and sleep length, default 1), ccWindow and hitIframes in seconds from 0 to 10 (default your 2.5 and 0.45), autoShake true or false (default on, an AI has no hands), firstWait in seconds from 0 (default 0, as yours; #40), wildStatusDivisor true or false (true divides a status-category hit on the leader by the wild neutral 50; default off, as yours; #41). Misty: statusCut 0.5, ccWindow 5, autoShake true, hitIframes 0, no enrage. Unknown keys are rejected. |
| runItems | { loop: [run item ids] }, playerEntity only | slice 6: gained per loop and cumulative, like cards; at most 4 in all and one stone. See Leader build and items. |

## Cards (slice 7a, 2026-10-31; replaces the per-move stacks of 2026-10-19)

A gym carries `cards` (Jess 2026-11-05: the leader plays like a player, so the cards belong to the leader, not to one mon). Try them first in `tools/move-lab.html`, which folds any cards into a mon's moves and prints the block to paste. They are keyed by loop and hold the cards GAINED at that loop, authored as a schedule, for example `cards: { 1: { damage: 3, count: 2, velocity: 3, area: 2 }, 2: { damage: 1 } }`. The pool for loop N is the running sum of loops 1 to N (`G.Gyms.cardsFor`), so Brock keeps his loop 1 cards in loop 2 and adds the new ones. Every mon the gym fields in that loop holds the WHOLE pool, folded by the same rules as the player's cards, so a card applies to every one of that mon's moves it fits (Area Up grows both Tackle's reach and Rock Throw's rocks); a card that fits none of a mon's moves does nothing for it. The number of cards gained per loop is a TUNE value, authored per gym (it does not mirror the player's picks). Team cards (slice 6, Jess 2026-11-07) go on a playerEntity gym only: Vitamins authored by stat as `vitamins:<stat>` (hp, atk, def, spa, spd or spe; Misty holds `'vitamins:spd': 3`, Zinc), Gate and Duration (they change the leader's own stage timers, as yours). Regen waits for slice 7 (it heals the bench). A team card targets the mon, not a move, so it skips the fit check. The old body takes no team cards. Card budget: a dev console warning at fight start when the pool passes level - 1 stacks (a player's picks by then), never a block. The validator rejects an unknown card, a team card on the old body, Regen, a Vitamins card that names no stat, a loop key outside 1 to 6, a non-whole stack count, a running total over a card's cap, and a card that fits no move of any mon fielded in the loop it is gained.

## Leader build and items (entity model slice 6, 2026-11-07; playerEntity gyms only)

Per slot, each keyed by loop and carried forward like move sets: `ivs` (six whole numbers 0 to 31), `evs` (six whole numbers 0 to 252, at most 510 in all), `nature` (a nature name, for example modest), `item` (one held item id). Per gym: `runItems` (above). Items go on through the same on / off code as yours, after the cards and max HP. A leader may not hold these, and the validator says why: Amulet Coin and Lucky Egg (human only), Snowball Badge (counts your kills), Brass Knuckles, Sharp Scissors, Pikachu's Tear and Re-Do (they read a team, back in slice 7), Choice Band and Choice Specs (a leader cannot honor the move lock), Rocky Helmet (bugged, see TODO). Life Orb costs the leader 1% of max HP per cast, as yours. Bright Powder does nothing until the leader AI dodges (slice 10). The old body rejects every build key and item.

## Signature fields

Optional tuning fields (added 2026-10-19, default 1, range above 0 up to 5): `power` multiplies the leader's damage and `tempo` divides its cooldowns, tells and recovery. On a playerEntity gym power must be 1 (cards do that job) and tempo is the AI's pace (slice 6). Current values: see js/data/gyms.js.

| Field | Values | Notes |
|---|---|---|
| line | the evolution line, base form first, for example Geodude > Graveler > Golem | stored in gyms.js as a stage ladder of national dex numbers, each with the level it appears at; every dex must exist in the Pokedex |
| stance | close, far, mixed | where it likes to fight. Default mixed. |
| sets | one move set per loop, 1 to 4 lines each, see below | per-loop sets (Jess 2026-11-02): keyed by loop number, the first at the loop the slot enters (slot N enters loop N), up to loop 6; a loop with no set keeps the last earlier one (G.Gyms.movesFor). Ids from the new move data (G.MoveDefs) with a gym form. In gyms.js, for example slot 1: `sets: { 1: [Tackle, Defense Curl, Rock Throw], 2: [Tackle, Rock Throw, Harden] }` holds the loop-2 set through loop 6. |
| fury | optional: hpBelow 50, plus any of speed, cooldown, damage percents | OFF by default. Pending your OK. |

## Stage ladders (added 2026-10-22)

A signature is a roster SLOT, and a slot is an evolution LINE. The stage it shows is the last stage whose level is at or below the gym's effective level (the locked gym level plus any gate-escalation bump), so a slot evolves as the level climbs and evolution requirements are ignored. Default bands (placeholder, TUNE): a 2-stage line shows its final form at level 35, a 3-stage line shows its mid form at 20 and its final form at 35. A line can override the levels. The first stage always starts at level 1. Stance, power and tempo belong to the slot and the move sets to the slot's loops, so a loop's set serves every stage.

## Validation rules (enforced by G.Gyms.validate, swept by docs/proposals/gym-harness.js)

- every move id exists in the new move data and has a GYM FORM (G.Gyms.formOf): a melee cone (caster radial shape aimed at the nearest foe), a nova (a ring or half ring that grows out of the body: Heat Wave, Hyper Voice, Bulldoze, Dark Pulse, Dazzling Gleam), a shot (travels along the aim; homing shots such as Confusion and Psychic count), a strike (lands on the spot locked when its tell starts: Thunderbolt) a dash (a swept dash to the spot locked when its tell starts, one hit there, then back to its start, with the move's i-frames; a 0.6 s tell showing a warning line and the hit circle; no body contact during it: Quick Attack, Jess 2026-11-02), a returns move (shapes that fly out along the aim and back to the mon, one hit per leg: Razor Leaf, 0.5 s tell), a beam (a straight line from the body along the aim, a 0.5 s tell showing a warning line the beam's length and width: Psybeam), a burst (several melee cones from one cast, each re-aimed at the player, 0.45 s tell, a close move for the stance: Fury Attack), a trail (a persistent casterMove emitter, kept like the player's persistent slots: alive while in the active group, ended by a stun, a swap or a faint, no tell: Toxic, Flame Wheel; all four Jess 2026-11-02), a delayed mark (your spot locked at the cast and hit when the move's delay ends, no other tell, the marker is the warning: Future Sight, Jess 2026-11-02), a pure self buff, or a self heal of max HP (Recover, Synthesis, Moonlight; cast with no tell whenever the mon is hurt and the move is off cooldown, Jess 2026-11-02). A chain move (Thunder Shock, Hex, Thunderbolt) takes its shape's form; its hops search the leader's foes, so with one player there is no hop (added 2026-11-01). Falls, other emitters, teleports and other persistent moves have no form yet. A push-only ring (Roar) is a nova and pushes the player (Player.push). Add a form only when the GymBrain (js/entities/boss-ai.js) casts it and a harness covers it.
- THE PICK (utility scorer, Jess 2026-11-01): every ready attack the player is in reach of gets a score, freshness x fit x opportunity, and the highest starts its tell. Freshness = seconds since that move's last tell started, over its cooldown, so every move gets turns and fast moves still come more often. Fit = 1, or 0.5 (POINT_BLANK, TUNE) for a shot or strike while the player is inside the mon's close reach, so up close it prefers its melee and still mixes in a shot every few attacks. Ties: melee, nova, strike, shot, then list order. Opportunity (TUNE constants in boss-ai.js): x1.5 (OPP_HEX) for a statusBonus move (Hex) while the player carries a major ailment; x0.75 (OPP_BLOCKED) for a move with a major ailment rider while the player already carries one; x1.25 (OPP_DROP) for a move with a foe stat drop that is not on the player yet; each once, else 1. No randomness. The ?dev hitbox overlay (G.Debug.hitbox) prints the leader's last scores. Built 2026-11-01; it replaced a fixed order that starved later moves.
- REACH (Jess 2026-11-01): a melee cone reaches its radius, a nova its full growth (both plus the player's body), a strike its range (default 420). A shot reaches as far as it flies, speed x lifetime + size, capped at its range; a homing shot gets no credit for turning. So Shadow Ball 345, Rock Throw 373, Psychic 166, Thunder Shock and Confusion 420. The far stance (170 to 300 px) shrinks while the mon's longest ready shot or strike falls short of it: it keeps the player within that reach minus 20 px, backing off only 40 px inside that, so a Psychic user walks in to land it. Code: G.Gyms.reachOf, GymBrain.ranged().
- Two close moves of different reach (found 2026-11-01, revised 2026-11-02): while any melee cone or nova is ready the brain keeps walking in, so against a player who stands still every close move lands (live loop-1 fights: Growlithe Bite 22 and Take Down 22, Rhyhorn Earthquake 17 and Body Slam 14). Against a player who backs off, the longer one is the one in reach, so the shorter cone lands less. Lore sets with two close moves (Blaine and Giovanni loop 1) are kept; feel-test them. Two or three shots are fine when their cooldowns leave room (docs/proposals/gym-harness.js check 10b proves every authored move gets cast).
- per-loop sets: the first set at the slot's entry loop, every key a loop from the entry loop to 6; in each set 1 to 4 moves, at least one damaging move, optional hpBelow in (0, 1); cards as above (a card must fit a move of at least one set)
- self heals (Recover, Synthesis, Moonlight; the heal form) are capped per fight at the loop number, per mon (Jess 2026-11-05): loop 1 casts it once, loop 2 twice, and so on. A drain move (Giga Drain) is not a self heal and is never capped. To make the one heal count, give it `hpBelow` so it is not spent at 99% HP.
- bonds (entity model slice 8, Jess 2026-11-07): on a `playerEntity` gym each move line is its own slot and the leader uses one at a time. Mark 2 to 4 lines of a set `bond: true` to join them into one slot that tells once (its longest member's tell) and fires every ready member on the release. A bond of one, a non-true value, or a bond on a gym without `playerEntity` is rejected.
- stance close, far or mixed; power and tempo above 0 up to 5; power exactly 1 on a playerEntity gym
- playerEntity gyms (slice 6): build keys and items as in Leader build and items; restrictions as in the encounter fields
- stage ladder non-empty, first stage at level 1, levels strictly increasing integers, every dex real
- unknown fields on a gym, slot or move are rejected (catches typos)

## Move line fields

One line per move: `move-id | only below X% HP` (weight and range are gone since slice 7a: every move autocasts on its own cooldown)

| Part | Values | Default |
|---|---|---|
| move-id | an id from the new move data, for example rock-throw | required |
| only below | a percent of the signature's HP: the move joins the mon's moves only below it | none |

Rules the converter will enforce (it stops and tells you instead of guessing):
- every move-id must exist in the new move data and have a gym form (see the validation rules)
- 1 to 4 moves per signature, at least one damaging move
- an Elite Four entry must have a level, a gym entry must not
- a species can repeat across leaders

## Template

```
### <id>: <Leader> (<arena type>)
kind: gym | elite4
badge: <Badge name>
level: <Elite Four only>
cards:
   loop 1: <card> <stacks>, ...
   loop 2: <card> <stacks>, ...   (gained that loop; the pool is the running sum)
signatures:
1. <Species>
   stance: close | far | mixed
   moves:
   - <move-id> | <only below %>
   - <move-id>
2. <Species>
   ...
```

## Pilot entry: Brock (Jess's choice, 2026-10-19)

Loop 1 uses the FIRST signature only, so the pilot is Geodude alone. Canon has Tackle and Defense Curl; Defense Curl is not in the catalog, so Harden stands in, and Jess added Rock Throw. Cards chosen by Jess 2026-10-31 (slice 7a).

```
### kanto-gym-1: Brock (rock)
kind: gym
badge: Boulder Badge
boost: atk +10%   (run-long, whole team; stat is hp, atk, def, spa, spd or spe)
cards:
   loop 1: damage 3, count 2, velocity 3, area 2
signatures:
1. Geodude
   stance: mixed
   moves:
   - tackle
   - rock-throw
   - harden
```

Notes: Geodude is Rock/Ground, base stats 40/80/100/30/30/20 (BST 300). Gym 1 spawns at 4:00, so its level is clock level at 4:00 (about 7.5) + 4, roughly L11 or L12 (rounding rule TBD). Speed 20 makes it nearly stationary, so Rock Throw carries the fight. With the cards: Tackle Power 52, reach 70 px; Rock Throw Power 58.5, 3 rocks of 11.7 px at 377 px/s; Harden climbs to +6 Defense in about 30 s.

## Catalog moves available today (js/data/moves.js)

normal: tackle, quick-attack, body-slam, hyper-voice, swords-dance, agility, harden, substitute
rock: rock-throw, rock-slide. ground: mud-shot, bulldoze, bonemerang, spikes. water: water-gun, bubble, bubble-beam, hydro-pump, aqua-ring
electric: thunder-shock, discharge, thunderbolt. grass: vine-whip, razor-leaf, leaf-storm, giga-drain. poison: sludge, poison-sting, toxic, toxic-spikes
psychic: confusion, psybeam, psychic, psycho-cut. fire: ember, flamethrower, fire-spin, heat-wave, will-o-wisp, flame-wheel
ice: ice-beam, powder-snow, hail. fighting: karate-chop, aura-sphere. ghost: lick, shadow-ball, hex. dragon: dragon-rage, dragon-dance
flying: gust, wing-attack, aerial-ace. bug: bug-bite, string-shot, bug-buzz. steel: metal-claw, flash-cannon, meteor-mash
dark: bite, dark-pulse, night-shade. fairy: fairy-wind, dazzling-gleam
