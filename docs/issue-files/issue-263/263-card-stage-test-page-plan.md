# 263: Card stage test page (plan)

Status on 2026-12-27: Jess approved the plan and its four assumptions. The three files are in `tools/`. Jess played three maps, and the results are in "Card stage test (#263)" of `130-room-cards.md`.

Issue #263, part of #130. The rules come from `docs/issue-files/issue-130/130-room-cards.md`. The page is a throwaway tool. The game does not change.

## Goal

Jess plays the card stage of one map without the fights. The test shows if the card stage has a downtime problem.

| Question | Pass line |
|---|---|
| How long is a card stage? | The median is 20 seconds or less, after the first map |
| How many card stages does a map of gym 1 have? | About 5 |
| Can a map get stuck? | 0 stuck maps in 5,000 automatic maps |
| Do the choices matter? | Jess decides from play |

## What Jess sees

```mermaid
flowchart LR
  A[Enter a room] --> B{Safe room?}
  B -- no --> C[Press Clear room]
  B -- yes --> D[Press Card Stage]
  C --> E[Card stage]
  D --> E
  E --> F{Gym on the board?}
  F -- no --> A
  F -- yes --> G[Enter the gym, or enter a new room]
  G --> H[Report]
```

- The grid is in the center. Each room shows its owner, its main effect and its totals. A closed door shows a lock.
- The hand is at the bottom. It stays in view between card stages, because the HUD of the game can show it during a fight.
- To place a card, Jess selects a card, turns it with a key or the mouse wheel, and clicks a door. Before the click, the page shows the new totals of each room that the card touches.
- The leader plays its turn in about 1 second. The page stops for a response only when Jess holds a card that Jess can play.
- The two discard piles, the two Buried piles and the count of each draw pile are in view.
- The Spawn Level points and the escalation are in view.

## Files

| File | Content |
|---|---|
| `tools/card-stage.js` | The rules, the placeholder cards and the state of one map. It has no page code. |
| `tools/card-stage-auto.js` | The leader's choices, a simple automatic player and the run of many maps |
| `tools/card-stage.html` | The page, the timers and the report |

- Reuses: the seeded source pattern and the browser and Node export of `tools/map-graph.js`. One seed always gives the same shuffles.
- New: the three files. No current tool has decks, hands or a grid.
- The page loads from `file://`, with no server.
- `node tools/card-stage-auto.js` does the automatic run too. The target time is less than 1 minute.

## Placeholder decks

| Side | Room cards (8) | Action cards (3) |
|---|---|---|
| Player | 6 effect cards (XP, Silver, PokeCoin, move speed, dodge distance, a stat), 1 PokeCenter, 1 Move Trainer | 1 hand removal, 2 top removals |
| Leader | 8 effect cards (more spawns, less XP, HP loss each second), and the gym card | 3 cards that turn the last placed footprint |

- The effect cards use the four shapes from the room cards doc: plus, corner, C and X.
- The Spawn Level points are 5 for a weak card, 20 for a strong card and 60 for a safe room.
- The doc gives no action cards for the leader. The turn card is a stand-in, so that the leader has something to play in its response windows.
- The page shows the respawn keyword on no card, because the page has no fights.

### Card values (placeholders)

| Side | Main effect | Adjacency effect | Shape | Points |
|---|---|---|---|---|
| Player | +5% XP | +5% Silver | Plus | 5 |
| Player | +5% Silver | +5% XP | Corner | 5 |
| Player | +5% PokeCoin | +5% PokeCoin | X | 5 |
| Player | +5% move speed | +5% dodge distance | C | 5 |
| Player | +10% Attack | +5% XP | Corner | 20 |
| Player | +10% Speed | A negative modifier becomes 10 points smaller | Plus | 20 |
| Player | PokeCenter | +5% move speed | Plus | 60 |
| Player | Move Trainer | +5% dodge distance | X | 60 |
| Leader (2 cards) | +10% spawns | -15% XP | Plus | 5 |
| Leader (2 cards) | +10% spawns | -10% Silver | Corner | 5 |
| Leader (2 cards) | -15% XP | +10% spawns | C | 5 |
| Leader (2 cards) | -0.5% HP each second | -0.5% HP each second | X | 20 |
| Leader | Gym | None | None | 0 |

An action card has 0 points.

## Rules to read before the build

Read these sections of `130-room-cards.md`. The later section wins when two sections disagree.

| Section | What it gives |
|---|---|
| "The card stage", "Hands and piles" | The steps, the draws and the shuffles |
| "Removal cards", "The gym card" | The two removal types, the forced play of the gym card, and escalation |
| "The board", "Pockets" | The grid, the doors, and the pocket stage |
| "Room cards" | The footprints, and how the totals add |
| "Fights and doors (talk 7)" | The deck sizes, the action card mix, the closed door and the safe rooms |

Edge cases for the page:

- The Start room is a fight room. Its clear starts the first card stage.
- The player can walk through each cleared room at no cost. A click on a room that touches a cleared room enters it.
- After the gym card is on the board, each new card stage adds 1 to escalation.
- When the two sides have no cards, the only next step is the gym.
- A map ends when the player enters the gym.

## The leader

- The leader skips the gym card while it has a different room card for the door.
- It gives each other choice a score from the totals that the placement makes. It selects the best score.
- The score of a room is the sum of its percent values. A value that helps the player counts against the leader. Each 0.5% of HP loss counts as 10 points.
- It plays an action card when the card makes its score better.
- The automatic player uses the same score for its own side. It enters the open room that has the best score, and it enters the gym only when no new room is left.

## The report

| Part | Content |
|---|---|
| Each card stage | Total time, the time of each step, the number of stops, the number of open doors |
| Each map | The number of card stages, the median and the longest stage, and what put the gym on the board |
| Automatic run | The spread of card stages for each map, the number of stuck maps, and the seed of each one |

- A map is stuck when the gym is not on the board and the player can do nothing. The player has no room to enter and no card stage to start.
- A button copies the report as text, so that Jess can paste it in chat.
- The page keeps the report in memory only. It does not write to the save of the game.

## Not built

- Fights, enemies, chasers and respawn
- The Pokebox Terminal, because only `Be the Very Best` uses it
- Rolled cards, rarity tiers and a deck editor
- The look of the game. The page uses the Unified colors and plain shapes.

## Risks

| Risk | Effect |
|---|---|
| No fight comes before the card stage | The times are only a first result. A real room needs a second test. |
| The placeholder effects have no consequence | Jess may place cards faster than in the game |
| The simple leader is weak | The number of card stages for each map can differ from the final game |

## Assumptions

1. The player selects any open door for the first card.
2. The player turns the footprint at the placement, after the first response window.
3. The leader sees the card that the player picked, because the card is on the stack.
4. The "Card Stage" prompt of a safe room works one time only.

## Rule readings in the build

The room cards doc did not fully answer these cases. The page uses the readings below, and Jess can change each one.

| Case | Reading |
|---|---|
| A side draws when its draw pile has 0 cards | The side shuffles its discard pile first, then draws. Top removal has the same rule. |
| A removal takes a card that is not the gym card | The card goes to the Buried pile of the leader. It adds no Spawn Level points. |
| The blind draw selects a card | The owner of the card selects the door and turns the card. In a pocket stage, the cell is random. |
| The adjacency effect of the +10% Speed card | It acts on the negative total that costs the player the most. It does not lift the total above 0. 10 points are 0.5% HP each second. |
| The score of the leader | A cleared room does not count. |
| The automatic player has a removal card | It plays the card at each chance. |
| No side has a room card to place | The card stage is empty. The median does not include it, but it adds 1 to escalation. |

## First automatic run

The run had 5,000 maps, from seed 1. The automatic player made each choice of the player.

| Measure | Result |
|---|---|
| Stuck maps | 0 |
| Card stages until the gym card is on the board | Median 4, range 1 to 11 |
| Maps that have the gym card on the board in card stage 1 | 723 (14%). After the ruling on the first hand: 272 (5%), because a top removal can still show the card. |
| Card stages that placed a card, until the player enters the gym | Median 7 |
| Empty card stages in a map | Median 8 |
