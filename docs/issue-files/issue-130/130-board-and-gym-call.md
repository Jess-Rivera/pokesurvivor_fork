# 130: The board and the Gym call (talk 8)

> **History (2026-12-28).** The rules of the map-card system are in `docs/specs/world/map-cards.md`. If this file disagrees with the spec, the spec wins.

Design talk between Jess and the AI agent on 2026-12-27 (Claude Code), after the card stage test (#263). This file holds the newest rules of the room card method. If it disagrees with `130-room-cards.md`, this file wins. It is not a spec, and no code uses it.

Three newer files replace parts of this file (talks 10 and 11):

| File | What it replaces here |
|---|---|
| `130-card-design.md` | The card stage, the extra cards, the card types, the hand and discard rules, and the time of the lock |
| `130-cell-bonuses.md` | The kinds of cell bonuses and their lists |
| `130-levels-and-xp.md` | It adds the level targets of the leaders and the XP of each map |

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

Each number in this file is a placeholder.

## The map in short

The map starts at its base level, and the timer raises it. The player and the leader claim cells of a board and grow. Then one side calls the Gym, and the other side gets one more card. The levels lock when that card stage ends. The player goes to the Gym through the rooms that are not cleared, while the wild level rises.

## The card stage

Talk 11 replaced the five steps of this section. The rules are in `130-card-design.md`, "The card stage (Jess)".

- Open doors do not set the number of cards. The coin flip and the blind draw go away.

## Card types (Jess)

| Type | When a side plays it | Examples (Idea) |
|---|---|---|
| Room | In its own step, on an empty cell | XP room, PokeCenter, drain room |
| Action | In its own step | Hand removal, top removal |
| Response | After the other side plays something | Turn a footprint, move a room by one cell, cancel a play |

- A side gets a response prompt only when it has a Response card that can act.
- A Response MAY react to a Gym call.
- Idea: a play is one move, the card and its cell together. Thus each play has one response window, not two.

The number of Response cards sets how frequently the game stops the player (Idea). The table is for a deck of 14 cards and a hand of 3:

| Response cards in the deck | Card stages in which the hand has one or more |
|---|---|
| 1 | 21% |
| 2 | 40% |
| 3 | 55% |

## Room cards on the board (Jess)

- A side MAY put a room card on any empty cell that is next to a room on the board. The room does not have to be the room that the player just cleared. Thus the map grows from Start. (Jess corrected this rule in talk 9.)
- A room card that has the `island` tag MAY go on any empty cell. Only some rooms have the tag.
- An island is a room that does not connect to Start. A side MUST NOT put a card next to an island, unless the cell is also next to a room that connects to Start.
- When the map grows to an island, the island becomes a normal room.
- Move a room MAY disconnect a room from Start. Then that room is an island (talk 15).
- No card can disconnect the Gym, or the room that the player is in, from Start (talk 15). The rule applies to each card that moves a room, destroys a room or returns a room to the hand.
- A claim means only that the card of the side is on the cell.
- Exception (Jess, talk 13): on the map of Sabrina, rooms cannot touch, and portals link the cells. A room goes on a cell that is linked to a room (`130-sabrina-deck.md`).
- The player MUST NOT cross an empty cell.
- A room card changes the empty cell to its room type. Then the card goes to the discard pile of its owner.
- Rare or special room cards MAY go to the Buried pile. Idea: the buildings are the first candidates, because a PokeCenter that comes back is a repeated heal.
- Only an extremely rare card MAY replace a room that is on the board.
- The position of Start on the board MUST be random for each map.
- The board has an edge, and it grows from gym to gym. Idea: about 5 x 5 at gym 1 and about 9 x 9 at gym 8. Jess (talk 12): the board of Misty is 5 x 7, the board of Lt. Surge is 6 x 6, and the board of Erika is 7 x 6. The board of Koga is 8 x 7, the board of Sabrina is 10 x 10, and the board of Blaine is 9 x 9. The board of Giovanni is 6 x 6, small on purpose (talk 14).

## The level of the map (Jess, talk 15)

This section replaces "Points: the rope".

| Who | Level |
|---|---|
| Map | It starts at the base level. The timer raises it while it burns. |
| Wild Pokemon | The level of the map |
| Leader | The level of the map, changed by Patience |
| Player | Only the XP that the player earns |

- The base level of the map of Brock is 1. The base level of the map of Misty is 13.
- The map gets to the target level of the leader (`130-levels-and-xp.md`) at the end of fight stage 3. For example, Brock is then at level 14.
- The player balances three things: the own level, the timer, and the energy that the player spends.

### Patience (Jess, talk 15)

The name is tentative. Each map has a Patience score. The game compares it with all the energy that the player spent on the map.

| Energy that the player spent | Level of the leader |
|---|---|
| Below the band near Patience | Lower than the level of the map |
| In the band | The level of the map |
| Above the band | Higher than the level of the map |

- Patience grows with each card stage. If it did not, an early Gym call would always give a weak leader.
- Wild Pokemon ignore Patience.

First numbers for Brock (Idea): Patience is about 5, 14 and 24 in the card stages 1, 2 and 3. The band is 4 energy to each side. Outside the band, each 4 energy change the leader by 1 level.

## The Gym call (Jess)

- The Gym is not a card. The player and the leader can each call it in each card stage, in place of a card.
- The side that calls the Gym selects its cell.
- The Gym MUST be next to a room that connects to Start.
- The distance from Start to the Gym MUST be more than half of the larger side of the board (talk 15). The distance is in grid steps, with no diagonals. The table "Minimum distance of the Gym" gives the numbers.
- On the map of Sabrina, the distance is in portal jumps (talk 15).
- No card can move the Gym (talk 15).
- The game puts the Gym on a legal open cell when the timer of fight stage 3 ends. It also does so when only one legal cell remains (`130-card-design.md`, "The Gym"). A cell that is too near to Start is not legal for the Gym.
- The Gym shows on the board at once. The other side gets one more card. Then the card stage ends and the levels lock.
- The lock applies to the level of the leader and to the level of the player.
- After the lock, escalation raises only the wild level.
- After the lock, the timer continues. Each time it is empty, the wild level rises by 1 and the timer starts again (talk 12).
- The game banks the XP that the player gets after the lock. It pays the XP when the player beats the Gym.
- A bad lock has no special help. It is part of the game.

| Side | What it wants to lock |
|---|---|
| Player | The leader at a level that the player can beat |
| Leader | A level that is high enough to beat the player, at a time when the player has few resources |

The level of Brock at each time, before Patience (an estimate from equal fight stages):

| The Gym comes | Level of Brock |
|---|---|
| In card stage 1 | About 1 |
| In card stage 2 | About 5 |
| In card stage 3 | About 10 |
| After fight stage 3 | 14 |

### Minimum distance of the Gym

| Board | Larger side | The Gym is at this number of steps or more |
|---|---|---|
| Brock, 5 x 5 | 5 | 3 |
| Lt. Surge and Giovanni, 6 x 6 | 6 | 4 |
| Misty, 5 x 7, and Erika, 7 x 6 | 7 | 4 |
| Koga, 8 x 7 | 8 | 5 |
| Blaine, 9 x 9 | 9 | 5 |
| Sabrina, 10 x 10 | 10 | 6 portal jumps |

Idea: the game shades the cells that are too near to Start from the start of the map.

### The gauntlet (Idea)

The player crosses a cleared room for free. Thus the call of the leader is only as strong as the rooms on the way that are not cleared.

- The leader wants a chain of bad rooms that connects to Start, with the Gym at its far end.
- The player has a reason to go into a leader room early: the clear removes a part of the chain. This answers the main finding of the #263 test.
- The rooms that the player claims and does not clear are part of the chain too.
- A room that has the respawn keyword stays in the chain after a clear.

## Height (Jess)

The board has two separate layers: height and cell bonuses. Height does not change a cell bonus. The height of the card's own cell sets the strength and the reach of the card.

| Height | Modifiers | Reach |
|---|---|---|
| +2 (highest) | x1.2 | The footprint, and 2 spill cells |
| +1 | x1.1 | The footprint, and 1 spill cell |
| 0 | x1 | The footprint |
| -1 | x0.8 | The footprint without 1 random adjacency cell |
| -2 (lowest) | x0.6 | Sealed: only the cell of the card |

- The height map MUST be random. It comes from a noise field, and each leader has weights that change the field. For example, Brock likes hills. Misty has a flat, continuous slope from one side to the other side, from +1 to -2 (`130-misty-deck.md`).
- The multiplier applies to the main effect and to each adjacency effect of the card. The height of the cell where an effect lands does not matter.
- The multiplier applies to every number on the card (Jess, talk 12). For example, the 10% of Undertow is 11% at +1 and 8% at -1. If an effect has no number, the height changes only its reach.
- A -2 cell is sealed. No adjacency effect and no spill goes in or out.
- The player MUST see each random result before the placement. Idea: the map sets each random result when the game makes the map. Thus the player cannot get a new result with the mouse.

### Movement between heights (Jess, talk 12)

A cell is not a square room. Each room has its own shape, and a corridor goes across the border between two cells. The player walks through the corridor.

| Height difference | Corridor | Timer uphill | Timer downhill |
|---|---|---|---|
| 0 | Flat | 1x | 1x |
| 1 | A slope that has no ledges | 1x | 1x |
| 2 | A slope that has a few lines of ledges | 1.5x | 1x |
| 3 or 4 | A slope that has many lines of ledges | 3x | 1x |

- The player can cross a ledge in the downhill direction only, with a jump.
- Each line of ledges has a gap. The gaps alternate between the two sides of the corridor. Thus the walk down is straight, and the walk up is a zigzag.
- No height difference stops the player. Thus the player cannot get stuck because of the height.
- The zigzag already makes the walk up about two times as long (an estimate from the drawing of Jess). The multiplier applies on top of that. The length of a corridor needs a playtest.

### Spill (Jess)

Spill moves the adjacency effect of a card to more cells, as water does.

1. Spill starts from the adjacency cells of the footprint. The spill cells are one pool for the full card.
2. Spill goes in the direction of the nearest low point. A low point is the nearest 0 that spill can get to downhill. If spill cannot get to a 0, it goes to the lowest cell that it can get to.
3. Each step MUST be a real drop. Spill does not go uphill or along level ground. Spill that has no lower cell is lost.
4. If two low points are equal, the result is random.
5. Spill MUST NOT go below 0. It MUST NOT go into a -2 cell, and it MUST NOT jump over a cell.

Example: a Plus on a +2 cell. The row shows the heights, then the result (C is the card, A is an adjacency cell, s is a spill cell).

```
Heights   +1  +1  +2  C  +2  +1   0
Result     .   .   A  C   A   s   s
```

On a perfect hill (+2, then a ring of +1, then a ring of 0), a Plus changes 6 cells: 4 adjacency cells and 2 random spill cells.

Effects of the rules (Idea):

- A 0 at the foot of a +2 is a good cell for the two sides.
- A -2 is a bunker for a PokeCenter, and it is also a moat for the cells behind it.
- A drain room in a -2 does not hurt its neighbors. Thus a -2 is the safe way through the ground of the leader.

## Cell bonuses (Jess, talk 9)

- A cell bonus is an independent thing on a cell. It MUST fire one time only.
- The player MUST see each cell bonus from the start of the map, as the player sees the heights.
- An `onPlace` cell MUST show two halves: one for the player and one for the leader. The side that puts a card on the cell gets its half.
- A bonus cell is one of two kinds: `onPlace` or `onClear`. No bonus is for the Gym.
- An `onClear` cell has one curseboon for the player, not two halves (Jess, talk 10).
- If a bonus cannot work in the room, it is lost. For example, an `onClear` bonus is lost in a room that has no fight.
- About 5% to 15% of the cells SHOULD have a bonus.
- There MUST be 2 or more empty cells between Start and a bonus cell. Thus the shortest route from Start to the bonus is 3 steps or more.

The lists are in `130-cell-bonuses.md`.

- A {type} bonus MUST apply only until the first clear of that room.
- The PokeCoin bonus MUST pay 20% of the PokeCoins that the room paid. It pays after the clear.
- Each room has a respawn count. The default is 0. The bonus adds 1. The respawn keyword of a leader card sets the count to infinity.

## Old rules that this talk replaces

| Section of `130-room-cards.md` | What changes |
|---|---|
| "The card stage" | `130-card-design.md` replaces it |
| "Hands and piles" | A room card goes to the discard pile, not out of play for the map |
| "Removal cards" | A removal cannot show the Gym. The effects of the removal cards on other cards stay. |
| "The gym card" | The Gym call replaces it. Escalation does not raise the leader. |
| "Levels" | The timer raises the level of the map from its base level. Patience changes the level of the leader until the lock. |
| "The board", "Pockets" | The board has an edge. A card goes next to any room that connects to Start, not only next to the cleared room. An `island` card goes on any empty cell. Pockets have no rule. |
| "Map length and the leader's deck" | Closed doors, and the rules for door 3 and for the gym card, go away |
| "Card stage test (#263)", Rulings | The two rulings have no use now, because no gym card exists and cards do not run out |

These rules stay: the footprints, the locked doors during a fight, the safe rooms, and respawn. The hand has 5 cards now (`130-card-design.md`).

## Open

- [Open] The base level of the other six maps.
- [Open] The Patience of each leader, the size of the band, and the levels for energy outside it.
- [Open, later] The size of the board in loop 2 and after it. Jess wants to complete the design of loop 1 first.
- The board first has a +2 cell at gym 4, on the map of Erika (Jess, talk 12). The older idea was: not at gym 1, because one card on a peak changes a large part of a 5 x 5 board.
- [Open] More cell bonuses, and how a curseboon rolls (`130-cell-bonuses.md`).
- [Open] How the weights of each leader change the noise field (its own talk).
- [Open] The minimum size of a deck.
- [Open] How a count changes with the height. For example, 3 Elites x 1.1 is not a whole number.
- [Open] The real cards of the three types, most of all leader cards that are a threat.
- [Open] How the leader selects the time of its call.
