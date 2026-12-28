# 130: The map and the deck of Lt. Surge, loop 1 (talk 12)

Design talk between Jess and the AI agent on 2026-12-28 (Claude Code). This file holds the third leader deck of the room card method. It is not a spec, and no code uses it.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

Each number in this file is a placeholder.

## The map (Jess)

- Lt. Surge is a careful soldier. His map punishes a player who acts before the player thinks.
- The board is 6 x 6. It has almost the same number of cells as the board of Misty, but the two locks can be in opposite corners.
- The ground is flat. Most cells are 0. The map has short lines of -2 cells (trenches) and a few +1 cells (posts).
- The height drops at once along the side of a trench. Each end of a trench has a -1 cell.
- The player can jump into a trench along its side. A climb over the side burns the timer at 1.5x, and a walk out at an end burns it at 1x (`130-board-and-gym-call.md`, "Movement between heights").
- Each trench cell is a sealed cell. Thus the adjacency effects of Minefield and Electric Terrain do not go into it.

| Owner of the room | Electric | Locals |
|---|---|---|
| Lt. Surge | 70% | 30% |
| Player (Idea) | 50% | 50% |

Pokemon for the two groups (Idea):

| Group | Common | Less common |
|---|---|---|
| Electric | Pikachu, Voltorb, Magnemite | Raichu, Electrode, Magneton, Electabuzz, Jolteon |
| Locals | Pidgey, Spearow, Rattata, Drowzee | Diglett, Meowth, Ekans, Sandshrew |

Diglett and Sandshrew are immune to Electric attacks. Thus a room card that gives one of them is a large reward on this map (Idea).

## The Class card: `Lt. Surge` (Jess)

The text of the card:

> **Lt. Surge** (Class, Unique)
> Electric attacks by your Pokemon have at least a 25% chance to paralyze each Pokemon they hit.
> Your Electric Pokemon deal 10% increased damage.
> Your Electric Pokemon deal 15% more damage to paralyzed Pokemon.
> The Speed, movement speed and dodge distance of your Pokemon are reduced by 15%. No effect can raise them.

- The card is raw power that has no speed.
- If an attack has a higher chance than 25%, it keeps that chance.
- Against a paralyzed Pokemon, the two bonuses give 1.10 x 1.15 = 1.265.

## The deck (Jess)

The first six rows are the base of each leader deck (`130-card-design.md`).

| Card | Type | Rarity | Copies |
|---|---|---|---|
| Base room | Room | Common | 6 |
| Scry 1 | Action | Common | 2 |
| Draw 1 | Action | Common | 2 |
| 3 Elite Voltorbs | Room | Uncommon | 3 |
| Move a room | Action | Uncommon | 3 |
| Turn a room | Action | Uncommon | 3 |
| Lock One | Room | Rare | 3 |
| Lock Two | Room | Rare | 3 |
| Minefield | Room | Rare | 3 |
| Cancel an Action card | Response | Rare | 2 |
| Cancel a room card | Response | Rare | 2 |
| Turn the room that the other side played, or move it one cell | Response | Rare | 2 |
| 1 Strong Elite Raichu | Room | Rare | 2 |
| Electric Terrain | Room | Legendary | 2 |
| Lt. Surge | Class | Unique | 1 |
| Thunderbolt | Response | Unique | 1 |
| **Total** | | | **40** |

This is the first leader deck that has Response cards. The cancels protect the locks.

### Lock One and Lock Two (Jess)

> **Lock One** (Room, Rare)
> The next line applies only while a Lock One and a Lock Two are on the board.
> No one can enter the Gym cell until every Lock One and every Lock Two on the board is cleared.
> This does not prevent a Gym call.
> No side can place this room where the only path to it crosses the Gym cell.

- Lock Two has the same text.
- The cards have no adjacency effects. The lock is the only effect of the card.
- The room has a normal fight, and it has no roll for the center (Idea).
- If one of the two locks leaves the board, the other lock has no effect.
- Lt. Surge sees about 15 of his 40 cards in three Card Phases. Thus he draws a Lock One and a Lock Two in about 58% of the maps, before Scry and Draw.

### Minefield (Idea that Jess accepted)

> **Minefield** (Room, Rare)
> Center and adjacency: in this room, Voltorbs lie on the floor. A Voltorb explodes when a Pokemon comes near it.

The player can see each Voltorb. The danger is a careless step, not a surprise.

### Electric Terrain (Jess)

> **Electric Terrain** (Room, Legendary)
> Center and adjacency: in this room, Electric attacks deal 30% more damage to grounded Pokemon.
> When an Electric attack hits a grounded Pokemon, it jumps one time to the nearest other grounded Pokemon and deals 50% of the damage.
>
> ***Grounded***: a Pokemon that is not Flying type and does not have Levitate.

- The jump applies to each side. Thus an attack on the player can jump to a wild Pokemon.
- At +1, the numbers are 33% and 55%. In a trench, they are 18% and 30%, and the effect does not go to other cells.

### Thunderbolt (Jess)

> **Thunderbolt** (Response, Unique)
> Cancel a card that is not a Class card. The owner of that card still pays the energy to play it.
> The owner of that card skips their next turn. This skip does not count as a Pass.

- The skip removes the turn only. The side can still respond.
- If the canceled card is the last card of a Card Phase, the skipped turn is in the next Card Phase.
- The skip gives Lt. Surge two turns in a row. That is sufficient for the two locks.

## Open

- [Open] The damage, the range and the number of Voltorbs for Minefield.
- [Open] The effect of the jump of Electric Terrain on paralysis: a jump can paralyze a Pokemon, or it cannot.
- [Open] The good effect of the adjacency of Minefield and Electric Terrain.
- [Open] The energy cost of the Class card and its drop rate.
- [Open] The team of Lt. Surge on loop 1.
- [Open] The energy cost of each card.
