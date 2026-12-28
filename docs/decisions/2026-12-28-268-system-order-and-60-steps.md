---
title: "#268 twelve systems in a fixed order at 60 steps a second, and lethal trades faint both units (Jess)"
date: 2026-12-28
issues: [268]
area: engine
canonical: "docs/specs/engine/ecs-architecture.md, System order and Step rate"
---
# 2026-12-28: #268 the system order and the step rate (Jess)

- Each sim step runs 12 systems in a fixed order, from the commands to the events. The table is in the spec.
- If two units hit each other for lethal damage in the same step, both faint.
- A dodge protects the unit from the step of the button press.
- If a unit fires a move and gets a stun in the same step, the move still occurs.
- The sim runs at 60 steps for each second. The render draws at the rate of the screen.
- Not chosen: 30 steps, because a dodge feels slower. Also not chosen: 120 steps, because the sim work is two times as large for a small gain.

Canonical: docs/specs/engine/ecs-architecture.md, "System order" and "Step rate".
