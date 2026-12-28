# 130: The map and the deck of Blaine, loop 1 (talks 13 and 14)

Design talks between Jess and the AI agent on 2026-12-28 (Claude Code). This file holds the seventh leader deck of the room card method. This file is not a spec, and no code uses it.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

Each number in this file is a placeholder.

## Who Blaine is (Jess)

Blaine is a mix, and the main part is that he burns. The parts are the quiz master, the showman, the volcano, and the man who burns himself to nothing.

The agent gave the facts about the source games from memory.

## The Class card: `Blaine` (Jess)

> **Blaine** (Class, Unique)
> Your Pokemon gain the Fire type in addition to their other types.
> Fire attacks by your Pokemon deal 100% more damage when they are super effective.
> Your active Pokemon is burned. This Burn ignores immunities, cannot be removed and does not end.
> Each tick of this Burn deals 1/8 of its max HP.
> When you swap, this Burn moves to the new active Pokemon, and its tick timer does not restart.
> When a Fire attack by your active Pokemon reduces the HP of a Pokemon, your active Pokemon heals the same amount of HP.
> A Pokemon can have any number of Burns. Each Burn deals its own damage.

- He feeds on the fire: only his Fire attacks keep him alive.
- The Burn is constant. It stays on the active Pokemon and not on one specific Pokemon, so the player swaps to share the damage.

These parts of the text are from the agent (Idea):

- The tick timer does not restart at a swap. Without this line, fast swaps avoid the Burn.
- The heal uses the HP that a Fire attack removes. The damage of a Burn does not heal.
- The last line applies to all Pokemon, also to the wild Pokemon.

Numbers (Idea). The current game has a tick each 2 seconds, and a normal Burn has 4 ticks of 1/16:

| Case | Result |
|---|---|
| The Burn of the card on one Pokemon, no heal | It faints after 16 seconds |
| The Burn of the card on a team of 6, no heal | The team faints after about 96 seconds |
| One normal Burn | 25% of max HP in 8 seconds |

- All six Pokemon of Blaine are Fire Pokemon. Thus the first line only changes a player who has the card.
- Water, Rock, Dragon and Fire Pokemon take half of the Fire damage, so he heals half.

## The map (Jess)

- The map is a volcano. The full board is the crater.
- The board is 9 x 9. The edge is +2, and the ring inside the edge is +1.
- The floor is noise from 0 to -2. The center cell is +2.
- The map has no special rule. The terrain and the deck do the work.
- His rooms have 70% Fire Pokemon and 30% locals.

An example from a script (the agent made it):

```
+2  +2  +2  +2  +2  +2  +2  +2  +2
+2  +1  +1  +1  +1  +1  +1  +1  +2
+2  +1  -2  -2   0  -2  -2  +1  +2
+2  +1  -1  -1   0  -2  -2  +1  +2
+2  +1  -1  -1  +2  -1  -1  +1  +2
+2  +1   0   0   0  -2  -2  +1  +2
+2  +1   0   0   0  -1  -1  +1  +2
+2  +1  +1  +1  +1  +1  +1  +1  +2
+2  +2  +2  +2  +2  +2  +2  +2  +2
```

Effects of the heights (Idea):

- The 0 cells collect the spill from the edge and from the center, as lava pools do.
- The -2 cells are safe from adjacency effects. But the climb from a -2 cell to the center burns the timer at 3x. The climb from a 0 cell burns it at 1.5x.
- The center is a natural cell for the Gym.

Pokemon for the two groups (Idea):

| Group | Common | Less common |
|---|---|---|
| Fire | Growlithe, Vulpix, Ponyta | Magmar, Arcanine, Ninetales, Rapidash |
| Locals (the Pokemon Mansion and the sea) | Koffing, Grimer, Rattata, Raticate | Weezing, Muk, Ditto, Tentacool |

## The deck (Jess)

The first six rows are the base of each leader deck (`130-card-design.md`).

| Card | Type | Rarity | Copies |
|---|---|---|---|
| Blank room | Room | Common | 6 |
| Scry 1 | Action | Common | 2 |
| Draw 1 | Action | Common | 2 |
| 3 Elite Rapidash | Room | Uncommon | 3 |
| Move a room | Action | Uncommon | 3 |
| Turn a room | Action | Uncommon | 3 |
| Fill with Lava | Action | Uncommon | 4 |
| 1 Strong Elite Arcanine | Room | Rare | 2 |
| Burning Knowledge | Room | Rare | 3 |
| Boiler | Room | Rare | 4 |
| Birthed From Fire | Action | Rare | 4 |
| Eruption | Action | Legendary | 1 |
| Laboratory | Room | Unique | 1 |
| Overheat (the TM card) | Action | Unique | 1 |
| Blaine | Class | Unique | 1 |
| **Total** | | | **40** |

The deck has 19 Rooms, 20 Actions and 1 Class card. It has no Response card.

### Fill with Lava (Jess)

> **Fill with Lava** (Action, Uncommon)
> Choose a room on the board. It can be the Gym. Lava covers 60% of its floor that has no lava.
> A grounded Pokemon that stands on lava loses 10% of its max HP per second.
> When it leaves the lava, it is burned. A swap also counts.
> A Pokemon can have only one Burn from lava. A new one restarts it.
> Fire Pokemon are immune to lava.

- The definition of "grounded" is in `130-lt-surge-deck.md`.
- The limit is only for the Burn from lava. That Burn stacks with each other Burn.
- One to four copies on one room cover 60%, 84%, 94% and 97% of the floor.
- One second on lava costs 35% of max HP in total, and three seconds cost 55%. The totals include the Burn.

### Burning Knowledge and Boiler (Jess)

> **Burning Knowledge** (Room, Rare)
> When this room is cleared, its doors stay locked and you are asked 1 Pokemon trivia question.
> If your answer is wrong, lava covers 20% of the floor that has no lava in each of the 8 cells around this room.
> This includes the Gym and -2 cells.
> After your answer, the doors open.

> **Boiler** (Room, Rare)
> In this room, Fire attacks ignore resistances to Fire.
> Adjacency: a roll from the pool (1 to 2%).

- Burning Knowledge has no adjacency effect. The lava is a part of its main effect.
- Boiler is only for the rooms on the way. It does not affect the Gym.
- Boiler applies to the two sides. Lapras and Dewgong take double damage in it, because only the weakness of their Ice type counts.

These parts of Burning Knowledge are from the agent (Idea):

- The player has one try and no time limit.
- An empty cell keeps its lava for the room that a side places there later.

### Birthed From Fire and Eruption (Jess)

> **Birthed From Fire** (Action, Rare)
> Choose a room on the board. It gains Respawn 7. If it already has Respawn, add 7.

> **Eruption** (Action, Legendary)
> Choose a room on the board that is not the Gym or Start. Destroy it. Put a new blank room on its cell.
> The new room is not cleared.

- Each respawn adds 1 enemy level in the room (`130-room-cards.md`, "Respawn"). Thus the last fight of one card is 7 levels higher.
- A respawned room does not lock its doors. Thus the player can walk across it and not clear it.
- Idea: on Burning Knowledge, each clear asks a new question.
- Before the lock, the respawns also give XP to the player.
- Eruption also removes the lava of the old room.

### Laboratory (Jess)

> **Laboratory** (Room, Unique)
> *Unique*: You may only have one copy of a card named "Laboratory" in your deck.
> Pokemon in this room give 20% increased XP.
> Adjacency (1 cell): when you place this room, choose two types.
> In that cell, the first type becomes the second type. This applies to Pokemon, attacks, and the text of cards and effects.
> This can affect the Gym.

- No other leader deck has a Unique room card. The 20% is an exception to the range for Unique rooms.
- The change goes in one direction only.
- Blaine chooses a type that is strong against him. He changes it into a type that he is strong against.
- Example: Water becomes Grass. The Fire attacks of Blaine then deal x4 damage to a Water Pokemon (x2, and 100% more from his Class card). Its Water attacks deal x0.5 damage to him.
- Idea: he chooses Water, Ground or Rock, the one that the team of the player has most. The second type is Grass, Ice, Bug or Steel.

### The TM card (Jess)

> **Overheat** (Action, Unique)
> Until the map is completed, this applies while your active Pokemon is your only Pokemon that has not fainted.
> Its attacks deal 20% of their damage as extra Fire damage.

- The name is from the agent (Idea). The first name from Jess was Burndown, but it is not the name of a TM.
- An attack that is not a Fire attack stays that way. Thus its extra Fire damage does not heal through the Class card.
- If Blaine has only one Pokemon on loop 1, the card applies during the full Gym.

## Open

- [Open] The name of the TM card: Overheat, or a different Fire TM (Fire Blast, Flare Blitz).
- [Open] The points of the Class card (1 level or more) and its drop rate.
- [Open] The points of each card.
