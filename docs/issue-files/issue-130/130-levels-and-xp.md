# 130: Levels, XP and enemy counts (talk 11)

> **History (2026-12-28).** The rules of the map-card system are in `docs/specs/world/map-cards.md`. If this file disagrees with the spec, the spec wins. This file still holds the XP estimate.

Design talk between Jess and the AI agent on 2026-12-27 (Claude Code). This file holds the level targets of the room card method. It is not a spec, and no code uses it.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

Each number in this file is a placeholder, except the level targets.

## Loops (Jess)

- A run has one loop. It ends after the last boss of the region. The design covers one loop at a time.
- The reason: levels without an end make the levels of the map and the card stage lose their meaning.

Idea: a loop is a difficulty that the player selects before the run. If the player wins on loop N, the next loop opens. The levels are the same on each loop, but each leader brings N Pokemon and a stronger deck.

## The level targets (Jess)

- The curve targets the level that each leader has in the source game.
- The player is at about level 50 at Gym 8.
- The large climb on the map of Koga stays. Jess does not want a smooth curve there.
- The map of Sabrina has almost no level gain. She MUST still be a threat.
- The number of enemies controls the XP of each map.

| Gym | Leader | Levels in Red and Blue | Target | Climb |
|---|---|---|---|---|
| 1 | Brock | 12, 14 | 14 | +13 |
| 2 | Misty | 18, 21 | 21 | +7 |
| 3 | Lt. Surge | 21, 18, 24 | 24 | +3 |
| 4 | Erika | 29, 24, 29 | 29 | +5 |
| 5 | Koga | 37, 39, 37, 43 | 43 | +14 |
| 6 | Sabrina | 38, 37, 38, 43 | 43 | 0 |
| 7 | Blaine | 42, 40, 42, 47 | 47 | +4 |
| 8 | Giovanni | 45, 42, 44, 45, 50 | 50 | +3 |

- The agent gave these levels from memory. A check against a source MUST come before the numbers go into the game.
- The team of a leader shares one level, as the team of the player does. Jess: the target is the highest level of the leader.
- The timer raises the map from its base level to the target (talk 15). Patience can move the leader above or below it (`130-board-and-gym-call.md`, "Patience").
- Thus the speed of the rise is different on each map, because the climb is different.

## The XP rate

The game uses the Gen 5 formula and the Medium Fast curve (`js/core/stats.js:xpYield`, `js/core/stats.js:xpToNext`). `XP_SCALAR` is 0.035 now. The rate is too low for this method, because ten rooms of 9 enemies give only level 3 to 5 on map 1.

Jess: the fights MUST be fun first. The XP gets its tuning after that, as a later issue.

This estimate uses half of the mainline rate and 10 rooms for each map:

| Map | Enemies for each room |
|---|---|
| Brock | 10 |
| Misty | 7 |
| Lt. Surge | 3 |
| Erika | 5 |
| Koga | 12 |
| Sabrina | 1 (for a climb of 1 level) |
| Blaine | 4 |
| Giovanni | 3 |

- The estimate assumes that the base XP of the wild Pokemon grows from 55 on map 1 to 165 on map 8. The growth is a guess.
- The late rooms are too empty at this rate. Idea: a lower XP rate on the late maps keeps the rooms full.
- Idea: the map of Sabrina has few enemies, but they are dangerous. It pays items, chests and cards in place of XP.

## Room size and enemy counts

- Jess: an early room has about 8 to 10 enemies.
- Jess: some rooms are too large to show all four edges on the screen at the same time. A room does not have the size of many screens.

First counts (Jess agreed to these counts as the start point):

| Room | Early maps | Late maps | Waves |
|---|---|---|---|
| Fits on the screen | 8 to 10 | 10 to 12 | 2 |
| Larger than the screen | 10 to 14 | 14 to 18 | 2 or 3 |

Idea: each room has a budget for its enemies. The budget buys many weak enemies or a few strong enemies. A spawn modifier changes the budget.

## Open

- [Open] The level targets of the other regions.
- [Open] How the counts of 8 to 18 enemies and the level targets fit together on each map. The XP estimate asks for fewer enemies on most maps.
- [Open] The XP rate of each map. Jess: later, after the fights are fun.
