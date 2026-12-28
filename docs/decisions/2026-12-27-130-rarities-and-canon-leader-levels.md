---
title: "#130 five card rarities, modifiers that stay in their room, and leader levels from the source game (Jess)"
date: 2026-12-27
issues: [130]
area: world
canonical: "docs/issue-files/issue-130/130-card-design.md"
---
# 2026-12-27: #130 rarities and leader levels (Jess)

- The rarities are common, uncommon, rare, legendary and unique. A deck has one copy of a Unique card at most.
- The rarity sets the `extra-play` tag, the adjacency and the range of the modifiers. A common card never has the tag, and a legendary or a unique card always has it.
- A footprint fits in the 3x3 grid of the card, and its size does not grow with the rarity.
- A modifier applies only in its room. A clear does not copy it to the run.
- The level curve targets the level of each leader in the source game, and the player is at about level 50 at Gym 8. The large climb at Koga stays.
- A room starts at 8 to 18 enemies. The count depends on the map and on the size of the room.
- The number of enemies controls the XP of each map. The XP rate gets its tuning later, after the fights are fun.
- Supersedes the line in 2026-12-27-130-card-stage-turns-and-passes that gives each room card the `extra-play` tag.

Canonical: docs/issue-files/issue-130/130-card-design.md (cards) and docs/issue-files/issue-130/130-levels-and-xp.md (levels).
