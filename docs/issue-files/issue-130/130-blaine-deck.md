# 130: The map and the deck of Blaine, loop 1 (talk 13)

Design talk between Jess and the AI agent on 2026-12-28 (Claude Code). This file holds the seventh leader deck of the room card method. The talk stopped at the first custom card of the deck. This file is not a spec, and no code uses it.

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

## The deck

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
| 1 Strong Elite Arcanine | Room | Rare | 2 (Idea) |
| Blaine | Class | Unique | 1 |
| **Total** | | | **26** |

14 cards remain. One of them is the Unique TM card.

### Fill with Lava (Jess)

The text from Jess: a room gains "A majority of the floor gains Lava. Lava deals 10% damage per sec". The literal text from the agent (Idea):

> **Fill with Lava** (Action, Uncommon)
> Choose a room on the board. Lava covers 60% of its floor.
> A grounded Pokemon that stands on lava loses 10% of its max HP per second.

The definition of "grounded" is in `130-lt-surge-deck.md`.

## Open

- [Open] Lava: are Fire Pokemon immune?
- [Open] Lava: can Blaine choose the Gym?
- [Open] Lava: does it also give a Burn?
- [Open] Lava: what do two copies on the same room do?
- [Open] The other 14 cards. Ideas for their jobs: cards that burn, cards that make the player easier to hit, and lava rooms that have a footprint. An answer to Water Pokemon is another idea.
- [Open] The points of the Class card (1 level or more) and its drop rate.
- [Open] The points of each card.
