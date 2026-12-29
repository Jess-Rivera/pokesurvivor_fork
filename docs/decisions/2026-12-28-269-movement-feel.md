---
title: "#269 movement is instant, falls carry inertia, and movement comes before art (Jess)"
date: 2026-12-28
issues: [269, 175]
area: engine
canonical: "docs/specs/world/rooms.md, Walking and Falling"
---
# 2026-12-28: #269 how a unit walks, climbs and falls (Jess)

- The tileset and all other art wait until the movement feels good. The first movement slice uses pill bodies.
- A unit starts and stops at once, with no slide. A recording of the game Sworn showed the same: full speed in about 2 frames.
- The walk speed is 7.7 tiles for each second. Jess selected it in a walk test that started at 6.7, the median speed of the old game.
- The camera trails behind the player.
- A unit walks slower on stairs, and it cannot go on or off at the sides.
- A unit falls when its middle is past an edge. It cannot steer until it lands.
- A fall carries inertia, not the walk speed. Jess rejected the walk speed, because a tap at an edge threw the unit far.
- The folders of `src/` follow the table in docs/specs/engine/ecs-architecture.md, "Folder".

Canonical: docs/specs/world/rooms.md, "Walking" and "Falling".
