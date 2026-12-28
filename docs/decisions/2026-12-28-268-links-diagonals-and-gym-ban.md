---
title: "#268 rooms link in 8 directions with 4 links at most, and the Gym goes outside a square ban around Start (Jess)"
date: 2026-12-28
issues: [268, 264, 267]
area: world
canonical: "docs/specs/world/map-cards.md"
---
# 2026-12-28: #268 links, diagonals and the ban distance of the Gym (Jess)

- A room can go on each of the 8 cells around a room. A diagonal corridor crosses the shared corner.
- A room has 4 links at most. The game makes the links at the placement, and two corridors never cross. Thus the order of the placements shapes the map.
- If more than 4 links are possible, the game rolls up to 3 random sets, and the owner turns through them. If no neighbor has a free link, the cell is illegal.
- The ban distance of the Gym is a square around Start, and a diagonal counts as 1 step. It is 2 on a 5 x 5 board and 3 on each larger board.
- The Gym can go on an empty cell that is not next to a room. The game fills the path with empty rooms: no fight, no reward, only time. The rule also applies to the map of Sabrina.
- The reason is a simulation of random placements on the map of Koga. After 8 rooms, 74% of the maps had no cell for the Gym next to a room.
- Supersedes the distance without diagonals in 2026-12-28-130-gym-distance-and-islands-from-move.
- Supersedes the rule that the Gym is next to a room in 2026-12-27-130-board-and-gym-call.

Canonical: docs/specs/world/map-cards.md.
