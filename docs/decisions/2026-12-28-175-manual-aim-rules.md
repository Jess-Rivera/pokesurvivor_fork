---
title: "#175 each move fires at the cursor from its own button, auto-aim and bonds go away, and manual aim is a part of the ECS build (Jess)"
date: 2026-12-28
issues: [175, 268]
area: moves
canonical: "docs/specs/moves/attack-controls.md"
---
# 2026-12-28: #175 the rules of manual aim (Jess)

- The four moves are on left click and right click, and on Shift and each click. Each attack goes to the cursor, and auto-aim is gone.
- A move fires when its button is down and it is ready. The four firing styles are on press, while held, on release and wind-up.
- A heavy move shows its area while the click is down. Its wind-up starts after the cooldown, and no other move works during that time. The move fires only if the player holds the click for the full wind-up.
- A dodge or a swap cancels an attack. The move stays ready if it did not fire yet.
- Bonds between moves go away.
- Manual aim is not a slice before the ECS. The order is: aim rules, ECS choices, one playable room, the moves in batches, then map cards (#264).
- The reason: the review of each move against the current swarm and the auto-fire is work that the rewrite removes.

Superseded in part: 2026-12-29-175-move-slot-style-and-keys replaces the buttons of the four moves.

Canonical: docs/specs/moves/attack-controls.md.
