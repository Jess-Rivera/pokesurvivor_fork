# 130: The board and the Gym call (talk 8)

Design talk between Jess and the AI agent on 2026-12-27 (Claude Code), after the card stage test (#263). This file holds the newest rules of the room card method. If it disagrees with `130-room-cards.md`, this file wins. It is not a spec, and no code uses it.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

Each number in this file is a placeholder.

## The map in short

The player and the leader start the map at the same level. They claim cells of a board and grow. Then one side calls the Gym, and each side gets one last card stage. After it, the levels lock. The player goes to the Gym through the rooms that are not cleared, while the wild level rises.

```mermaid
flowchart LR
  A[Clear a room] --> B[Card stage]
  B --> C{Gym called?}
  C -- no --> A
  C -- yes --> D[The Gym is on the board]
  D --> E[Clear one more room]
  E --> F[Last card stage]
  F --> G[Levels lock]
  G --> H[Go to the Gym while the wild level rises]
  H --> I[Beat the leader and get the banked XP]
```

## The card stage (Jess)

| Step | Who | What |
|---|---|---|
| 1 | Player | Play a card from the hand, or call the Gym |
| 2 | Leader | Play a card from the hand, or call the Gym |
| 3 | Player | Prompt: play one extra card. Its point cost is double, and the leader can answer for free. |
| 4 | Leader | Play one extra card or pass |
| 5 | The two sides | Discard the hand and draw 3 |

The answer of the player in step 3 sets the price of the leader's extra card:

| The player | The extra card of the leader |
|---|---|
| Played an extra card | It goes to the discard pile, as a normal card does |
| Passed | It goes to the Buried pile |

- Only a card that has the `extra-play` tag can be an extra card. The tag name is not final.
- Each room card MUST have the tag. Some rare action cards MAY have it.
- Open doors do not set the number of cards. The coin flip and the blind draw go away.

Why the leader pays with a burial (Idea): the Buried pile is face up, so the player sees the leader spend its deck. A card that the leader will not draw again has a low value near the end of the map. Thus the leader naturally plays more extra cards after the Gym call.

## Card types (Jess)

| Type | When a side plays it | Examples (Idea) |
|---|---|---|
| Room | In its own step, on an empty cell | XP room, PokeCenter, drain room |
| Action | In its own step | Hand removal, top removal |
| Response | After the other side plays something | Turn a footprint, move a room by one cell, cancel a play |

- A side gets a response prompt only when it has a Response card that can act.
- A Response MAY react to a Gym call.
- Idea: a play is one move, the card and its cell together. Thus each play has one response window, not two.
- Idea: the extra cards of steps 3 and 4 have no response window.

The number of Response cards sets how frequently the game stops the player (Idea). The table is for a deck of 14 cards and a hand of 3:

| Response cards in the deck | Card stages in which the hand has one or more |
|---|---|
| 1 | 21% |
| 2 | 40% |
| 3 | 55% |

## Room cards on the board (Jess)

- A side MAY put a room card on any empty cell of the board. The cell does not have to be next to a room.
- A claim means only that the card of the side is on the cell.
- The player MUST NOT cross an empty cell.
- A room card changes the empty cell to its room type. Then the card goes to the discard pile of its owner.
- Rare or special room cards MAY go to the Buried pile. Idea: the buildings are the first candidates, because a PokeCenter that comes back is a repeated heal.
- Only an extremely rare card MAY replace a room that is on the board.
- The board has an edge, and it grows from gym to gym. Idea: about 5 x 5 at gym 1 and about 9 x 9 at gym 8.

## Points: the rope (Jess)

- Each card MUST have a point cost. Action cards and Response cards have one too.
- The points move the level of the monsters and of the leader. The current placeholder is 100 points for 1 level.
- The level also rises by a fixed amount at each card stage (the steady rise).
- Jess considers a negative point cost for the cards of the leader. This part is not final. The two sides then share one rope:

| Side | A strong card | The price |
|---|---|---|
| Player | Helps the player | The monsters and the leader get stronger |
| Leader | Hurts the player | The monsters and the leader get weaker |

Why the steady rise is necessary (Idea): the two sides mostly cancel each other on the rope. But the player gets XP during the full map. Without the rise, a player who waits always wins.

## The Gym call (Jess)

- The Gym is not a card. The player and the leader can each call it in each card stage, in place of a card.
- The side that calls the Gym selects its cell.
- The Gym MUST be next to a room that connects to Start. The leader MUST NOT put it on an island.
- The Gym shows on the board at once. The levels lock after one more card stage.
- The lock applies to the level of the leader and to the level of the player.
- After the lock, escalation raises only the wild level.
- The game banks the XP that the player gets after the lock. It pays the XP when the player beats the Gym.
- The leader starts each map at the level of the player.
- A bad lock has no special help. It is part of the game.

| Side | What it wants to lock |
|---|---|
| Player | The leader at a level that the player can beat |
| Leader | A level that is high enough to beat the player, at a time when the player has few resources |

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

- The multiplier applies to the main effect and to each adjacency effect of the card. The height of the cell where an effect lands does not matter.
- A -2 cell is sealed. No adjacency effect and no spill goes in or out.
- The player MUST see each random result before the placement. Idea: the map sets each random result when the game makes the map. Thus the player cannot get a new result with the mouse.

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

## Cell bonuses (Idea)

Jess ruled only that a cell bonus is an independent thing on a cell. The agent proposed three kinds, and Jess did not rule on them:

| Kind | Example | Why the leader wants the cell |
|---|---|---|
| For a placement there | Draw a card, or the card costs no points | The leader gets the same bonus |
| For the clear of the room | A chest, a held item, an evolution stone | The leader cannot collect it, but it can put a bad room there |
| For the Gym there | The terrain helps one type | The leader wants the terrain of its own type |

## Old rules that this talk replaces

| Section of `130-room-cards.md` | What changes |
|---|---|
| "The card stage" | The five steps above replace it |
| "Hands and piles" | A room card goes to the discard pile, not out of play for the map |
| "Removal cards" | A removal cannot show the Gym. The effects of the removal cards on other cards stay. |
| "The gym card" | The Gym call replaces it. Escalation does not raise the leader. |
| "Levels" | The leader starts at the level of the player. Points and the steady rise move it until the lock. |
| "The board", "Pockets" | The board has an edge. Doors do not limit a placement, and pockets have no rule. |
| "Map length and the leader's deck" | Closed doors, and the rules for door 3 and for the gym card, go away |
| "Card stage test (#263)", Rulings | The two rulings have no use now, because no gym card exists and cards do not run out |

These rules stay: the footprints, the locked doors during a fight, the safe rooms, respawn, and a hand of 3.

## Open

- [Open] The amount of the steady rise.
- [Open] The negative point cost of the leader cards, and what the points do after the lock.
- [Open] The gym at which the board first has a +2 cell. Idea: not at gym 1, because one card on a peak changes a large part of a 5 x 5 board.
- [Open] The kinds of cell bonuses, and who gets them.
- [Open] Does the player see each cell bonus from the start of the map? The agent proposes yes.
- [Open] Where the height map and the bonuses come from: a layout for each gym, or a random one.
- [Open] A board that is full before a side calls the Gym.
- [Open] The minimum size of a deck.
- [Open] The real cards of the three types, most of all leader cards that are a threat.
- [Open] How the leader selects the time of its call.
