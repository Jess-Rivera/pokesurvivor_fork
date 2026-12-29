---
title: "#269 a cell is 80 x 80 tiles, and a room has floor layers, walls with z-levels, and a z for each thing that moves (Jess)"
date: 2026-12-28
issues: [269, 264]
area: world
canonical: "docs/specs/world/rooms.md"
---
# 2026-12-28: #269 the tiles, the layers and the z of a room (Jess)

- A cell of the board is a square of 80 x 80 tiles. Jess compared 64, 80 and 96.
- Ground level in a room is not the height of a cell. A room has high ground and low ground for the fight.
- A room has a stack of floor layers. Jess rejected one height for each tile, because a unit must walk above and below a bridge.
- The base ground is z = 0. Each wall gives the z-levels that it fills. The ring at the edge of a room fills all levels.
- A unit uses a ramp or stairs to get to a higher level, and it can drop from each edge. High ground gives no damage bonus.
- A straight shot is a line through the height of the room, and the corner of a cliff can stop it in the two directions. A lobbed move goes above cliffs.

Canonical: docs/specs/world/rooms.md.
