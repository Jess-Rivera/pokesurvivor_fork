---
title: "#269 a free jump climbs one level, the dash is the dodge, and the ground has speed modifiers (Jess)"
date: 2026-12-29
issues: [269, 184]
area: engine
canonical: "docs/specs/world/rooms.md, Movement between levels, Jump and dash, Speed of the ground"
---
# 2026-12-29: #269 the jump, the dash and the speed of the ground (Jess)

- Walls and high ground have 2 levels, because 1 level looks too short beside the sprites. Areas of 1 level are small hills.
- The feet change height only on a transition piece (stairs, a ramp or a bank). A jump climbs 1 level and never 2.
- A step of 1 level beside a cliff of 2 levels is a second way up, as an alternative to the stairs.
- The jump is free, and the unit cannot steer in it. The dash is also the dodge, and it costs a charge.
- A dash multiplies the velocity of the unit, and the multiplier decays quickly. Gravity always applies in the air.
- A jump and an early dash climb 2 levels from the ground of the unit, also over a wall. A unit that lands on a wall slides to a side.
- Wild Pokemon can jump, but they cannot dash. Thus an island that needs a jump and a dash is a reward for skill.
- The player and wild Pokemon can fire straight shots in the air. A shot at the top of a jump can reach high ground.
- The ground has speed modifiers. A river is low ground that is slow, and a skilled player crosses it with a jump and a dash.
- More speed makes a jump longer. Jess intends this.
- Weight has five tiers, because the range of the species is too wide. The limits and the effects are proposals.

This replaces the rule of 2026-12-28 that a unit MUST use a ramp or stairs to climb.

Canonical: docs/specs/world/rooms.md.
