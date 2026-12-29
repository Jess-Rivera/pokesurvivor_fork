---
title: "#269 a unit has one brain made of components, numbers are in typed arrays, and each spec rule has a tag (Jess)"
date: 2026-12-29
issues: [269, 268]
area: engine
canonical: "docs/specs/engine/ecs-architecture.md, The sim and the render, System order, Entity rules"
---
# 2026-12-29: #269 brains, typed arrays and rule tags (Jess)

- A unit has exactly one brain at a time: the player, a wild AI or a leader AI. The components of a brain stack, and the Brock component holds only the differences of Brock.
- The brain sets the command. Then an effect such as confusion can change it, in the same way for each unit.
- System 1 sets the commands. System 3 steers the units before the dodge. System 5 moves the bodies and checks the walls in one movement.
- Each number in a component is in a typed array, `Float64Array` by default. `Float32Array` changes 7.7 to 7.6999998, and the wall checks compare exact tile edges.
- The limit is 10,000 entities at the same time. A spawn past the limit gives an error.
- A thing that a unit can have many of, for example a status, is its own entity that has a link to its owner.
- A derived stat, for example the final Attack, is not stored. A fact about an entity, for example its ground height, is in a component.
- Each rule of a spec has a tag. Text from the agent is `[Proposed]` until Jess approves that text.

Canonical: docs/specs/engine/ecs-architecture.md.
