# 130: The map and the deck of Misty, loop 1 (talk 12)

Design talk between Jess and the AI agent on 2026-12-28 (Claude Code). This file holds the second leader deck of the room card method. It is not a spec, and no code uses it.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

Each number in this file is a placeholder.

## The map (Jess)

- The board is 5 x 7. The slope goes across the short side.
- The heights go from +1 to -2. The map has no +2 cell.
- The theme is a beach: +1 is dry sand, 0 is wet sand, -1 is the shoreline, and -2 is the water.
- The map has a wide band of 0 cells, because spill stops at 0. It has only a few -2 cells.

| Owner of the room | Water | Locals |
|---|---|---|
| Misty | 70% | 30% |
| Player (Idea) | 50% | 50% |

Pokemon for the two groups (Idea):

| Group | Common | Less common |
|---|---|---|
| Water | Staryu, Psyduck, Goldeen, Poliwag, Krabby, Horsea | Starmie, Tentacool, Shellder, Slowpoke, Seel, Magikarp, Lapras |
| Locals | Pidgey, Rattata, Caterpie, Weedle, Oddish, Bellsprout | Abra, Venonat, Spearow, Meowth |

An example from Jess that shows 5 of the 7 rows:

```
+1  +1   0  -1  -2
+1   0   0   0  -1
+1  +1   0   0  -1
+1   0   0  -1  -2
+1  +1   0  -1  -1
```

Ideas for the map:

- The noise is one strong tilt and a small wobble. Cells that touch along the slope differ by 1 at most.
- The low side can be on each of the two long sides.

## The Class card: `Misty` (Jess)

The text of the card:

> **Misty** (Class, Unique)
> The moves of your Pokemon have 25% less cooldown.
> The moves of wild Pokemon on this map have 10% less cooldown.
> Your Pokemon take 20% more damage from attacks.
> The movement speed of all Pokemon that do not have the Water type is reduced by 15%.

- The card is Misty as a Gym leader: an all-out offensive.
- The slow is the drag of the water. It applies to the Pokemon of the two sides and to the wild Pokemon.

## The deck

- Jess: the plan of the deck is to prepare debuffs for the next room. The deck uses many adjacency effects.
- Jess: the debuffs are on/off effects. They are not small numbers that add together.
- The first six rows are the base of each leader deck (`130-card-design.md`).

| Card | Type | Rarity | Copies |
|---|---|---|---|
| Blank room | Room | Common | 6 |
| Scry 1 | Action | Common | 2 |
| Draw 1 | Action | Common | 2 |
| 3 Elite Staryus | Room | Uncommon | 3 |
| Move a room | Action | Uncommon | 3 |
| Turn a room | Action | Uncommon | 3 |
| Battering Waves | Room | Rare | 4 |
| Undertow | Room | Rare | 4 |
| Confuse Ray | Room | Rare | 4 |
| 1 Strong Elite Starmie | Room | Rare | 2 |
| Your next room has all 8 adjacency cells | Action | Rare | 2 |
| Rain | Room | Legendary | 3 |
| Misty | Class | Unique | 1 |
| Water Pulse | Action | Unique | 1 |
| **Total** | | | **40** |

The effects are from Jess, except the effect of Water Pulse. The agent proposed Water Pulse and the text of each card, and Jess liked Water Pulse.

| Card | Text |
|---|---|
| Battering Waves | Adjacency: in this room, the delay between two swaps is 10 seconds. |
| Undertow | Center: in this room, when a Pokemon replaces the active Pokemon, it loses 10% of its max HP. If this room is on a sealed cell, it loses 25% instead. This includes the replacement of a fainted Pokemon. |
| Confuse Ray | Adjacency: in this room, a Pokemon that a Water attack hits becomes confused. |
| Rain | Center and adjacency: it rains in this room. |
| Water Pulse | Choose a room on the board. Each adjacency effect of that room also applies to each cell in its row and its column. |

- Undertow can make a Pokemon faint (Jess). The 10% is a part of the max HP (Jess).
- The effect of Battering Waves and of Confuse Ray is on the adjacency cells. Their center is a roll from the pool of the rarity (Jess).
- The effect of Undertow is on the center (Jess). Its adjacency is a roll from the pool of the rarity (Idea).
- Undertow makes a -2 cell a safe place or a trap. The side that claims the cell first makes the choice.
- The height multiplies the 25% by 0.6. Thus Undertow takes 15% on a -2 cell, 11% at +1, 10% at 0 and 8% at -1.
- The good effect of Battering Waves is N% more Silver and PokeCoin in the adjacency cells (Jess).
- The good effect of Undertow is N% more Silver and PokeCoin in its own room, because its debuff is on the center (Jess).
- The delay between two swaps is very short in the new game (Jess). Thus Battering Waves is a large change.
- Water Pulse does not change the Gym cell, because the Gym cell is immune.
- Confuse Ray also applies to the wild Pokemon that the Water attacks of the player hit.

## Energy, difficulty and signature tags (Idea, talk 15)

Jess: the numbers of the table can change later (#265). A room is hard at a difficulty of 3 or more. A small bad effect from an adjacency cell adds 1.

| Card | Energy | Difficulty | Signature |
|---|---|---|---|
| Blank room | 1 | 0 | No |
| Scry 1, Draw 1 | 1 | None | No |
| Move a room, Turn a room | 2 | None | No |
| 3 Elite Staryus | 2 | 3 (hard) | No |
| Battering Waves | 3 | 2, on each adjacency cell | No |
| Undertow | 3 | 2, or 3 (hard) on a sealed cell | No |
| Confuse Ray | 3 | 1, on each adjacency cell | Yes |
| 1 Strong Elite Starmie | 3 | 3 (hard) | No |
| Your next room has all 8 adjacency cells | 3 | None | No |
| Rain | 5 | 1, on the center and on each adjacency cell | Yes |
| Water Pulse | 6 | None | Yes |
| Misty | 8 | None | Yes |

- The average card costs 2.6 energy. A full hand costs about 13, so Misty cannot play each card.
- The same debuff counts one time only in a room.
- The debuffs can also make a room of the player hard. Then the player gets the bonus energy.

## Open

- [Open] The center pool for a leader. The rare pool has chests and buildings, but the center of a leader has only bad effects.
- [Open] The value of N for the Silver and the PokeCoin.
- [Open] The small good effect of Confuse Ray and of Rain. For Confuse Ray, the confused wild Pokemon may be sufficient (Idea).
- [Open] The energy cost of the Class card and its drop rate.
- [Open] The 10% for the wild Pokemon. It may be too small to see. A playtest MUST show it.
