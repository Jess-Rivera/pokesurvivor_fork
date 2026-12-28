# 130: The map and the deck of Koga, loop 1 (talk 12)

Design talk between Jess and the AI agent on 2026-12-28 (Claude Code). This file holds the fifth leader deck of the room card method. It is not a spec, and no code uses it.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

Each number in this file is a placeholder.

## The map (Jess)

- The player does not know what happens to the team. The rooms of Koga are face down, and the poison does the damage.
- The board is 8 x 7. The large climb of this map (14 levels) needs more rooms.
- The heights are sharp and broken. Many cells that touch differ by 2 or more, so the walk uphill is long (`130-board-and-gym-call.md`, "Movement between heights").
- The map has no rule that gives each high area an easy way up.

An example from a script (the agent made it):

```
-2  -1  -1   0   0   0  +1  +1
-2  +2  -1  +1  +1  -2  -2  +1
-2  +2  +1  +1   0  -2  -2  -2
-2  +2  -1  +1  +1   0  -2  -2
 0  +2  -1  -2  -2  -1  -2  -2
 0  +2   0  -2  +1  -1  -2  -2
 0  +2   0  +1  +1  -1  -2  -1
```

In this example, 33 of the 97 borders between cells have a height difference of 2 or more.

| Owner of the room | Poison | Locals |
|---|---|---|
| Koga | 70% | 30% |
| Player (Idea) | 50% | 50% |

Pokemon for the two groups (Idea):

| Group | Common | Less common |
|---|---|---|
| Poison | Koffing, Grimer, Venonat, Ekans, Zubat, Nidoran | Weezing, Muk, Venomoth, Arbok, Golbat, Tentacool |
| Locals (the Safari Zone) | Exeggcute, Rhyhorn, Doduo | Tauros, Kangaskhan, Scyther, Pinsir, Chansey |

## The Class card: `Koga` (Jess)

The text of the card:

> **Koga** (Class, Unique)
> {Poison} attacks by your Pokemon always poison.
> {Poison} attacks by your Pokemon ignore immunities.
> Attacks by your Pokemon deal 1 damage.
> Self-Destruct is not affected by this card.
> Each of your Pokemon can learn Self-Destruct.
> Your dodge is replaced by Teleport.
>
> ***Teleport***: You instantly move up to 300 px. You take no damage for 0.3 seconds after. 3 second cooldown.

- Poison is not an attack. Thus the poison keeps its full damage.
- "Ignore immunities" applies to the Poison status and to the type chart. Thus Poison and Steel Pokemon are not safe.
- To learn a move, a Pokemon uses an empty move slot or replaces a move.
- Idea: Teleport does not cross a wall.
- Self-Destruct makes its user faint (`docs/specs/moves/move-intent.md`). Idea: the attack lands before its user faints. Thus the user wins if the two last Pokemon faint together.

## The deck (Jess)

The first six rows are the base of each leader deck (`130-card-design.md`). Each room card in the deck has the Hidden keyword, also the blank rooms.

> ***Hidden***: This room is played face down. Its text is revealed when the player enters it.

- The player sees the owner of a Hidden room. The change of the level shows the points of the card, so a large change is a clue (Idea).
- If the player plays a Hidden card, the leader has no information about the card for its decisions (Jess).

| Card | Type | Rarity | Copies |
|---|---|---|---|
| Blank room | Room | Common | 6 |
| Scry 1 | Action | Common | 2 |
| Draw 1 | Action | Common | 2 |
| 3 Elite Koffings | Room | Uncommon | 3 |
| Move a room | Action | Uncommon | 3 |
| Turn a room | Action | Uncommon | 3 |
| Smokescreen | Room | Rare | 4 |
| Festering Air | Room | Rare | 4 |
| Double Team | Room | Rare | 3 |
| 1 Strong Elite Weezing | Room | Rare | 2 |
| Vanish | Action | Rare | 2 |
| Substitution | Response | Rare | 2 |
| Toxic Spikes | Room | Legendary | 2 |
| Koga | Class | Unique | 1 |
| Toxic | Action | Unique | 1 |
| **Total** | | | **40** |

The agent proposed the cards in the next table, and Jess accepted them. Jess changed Double Team.

| Card | Text |
|---|---|
| Smokescreen | Adjacency: in this room, the player can only see 200 px around their active Pokemon. |
| Festering Air | Adjacency: in this room, the duration of poison is infinite. |
| Double Team | Center: each wild Pokemon in this room has a copy that has 1 HP. Copies give no XP and no drops. |
| Vanish | Turn one of your rooms face down. It swaps places with another of your rooms. |
| Substitution | Play this card when a card targets one of your rooms. That card targets another of your rooms instead. |
| Toxic Spikes | Center and adjacency: spikes cover parts of the floor. A grounded Pokemon that touches a spike is poisoned. A grounded Poison type that touches a spike removes it. |

The attacks of a copy from Double Team have the same damage as the attacks of the original (Jess).

### Toxic (Jess)

> **Toxic** (Action, Unique)
> Poison reduces max HP instead of HP.
> Each tick is based on the Pokemon's original max HP.
> Poison cannot reduce max HP below 1.
> This card ends when the map is completed. Lost max HP then returns.

- The card applies to each poisoned Pokemon: the two teams and the wild Pokemon.
- A berry or a PokeCenter cures the poison, but the lost max HP does not return before the end of the map.
- The current HP of a Pokemon decreases only when its max HP is lower than its current HP. Thus the card hurts a healthy Pokemon most.
- In the current game, one poison has 4 ticks of 1/8. At that rate, one full poison takes half of the original max HP, and two take all of it to the minimum of 1. The length of a turn in the new game is open (`130-room-cards.md`, "Open (talk 7)").
- At 1 max HP, one hit from the 1 damage attacks of the Class card is sufficient.
- In a room that has Festering Air, the poison does not end. Thus the max HP decreases until the player cures the poison.
- This version replaces a version that had stacks and an infinite duration (Jess).

## Open

- [Open] The good effect of the adjacency of Smokescreen, Festering Air and Toxic Spikes.
- [Open] The points of the Class card (1 level or more) and its drop rate.
- [Open] The team of Koga on loop 1.
- [Open] The points of each card.
