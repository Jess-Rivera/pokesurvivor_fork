---
title: "#130 the card stage uses turns and passes, a map has 3 card stages at most, and points are the only cost (Jess)"
date: 2026-12-27
issues: [130]
area: world
canonical: "docs/issue-files/issue-130/130-card-design.md"
---
# 2026-12-27: #130 the card stage uses turns and passes (Jess)

- Each side has a hand of 5 cards and draws one time for each card stage. The player has the first turn, then the turns alternate.
- A turn is one card, a pass or a Gym call. After a pass, a Gym call or an empty hand, the other side gets one more card. Then the card stage ends. A side that passed can still respond.
- Each room card has the `extra-play` tag. Each extra card on a turn has a higher cost multiplier, and the multiplier resets each turn.
- Points are the only cost. A canceled card still pays its points, on the two sides.
- A map has 3 card stages at most. The timer burns the full time that the player is in the map, and it only starts the next card stage.
- After a Gym call, the levels lock when that card stage ends. The game puts the Gym on a legal cell after card stage 3, or when only one legal cell remains.
- Supersedes the gauge in 2026-12-27-130-card-design-restart. It also supersedes the extra card rules and the time of the lock in 2026-12-27-130-board-and-gym-call.

Canonical: docs/issue-files/issue-130/130-card-design.md.
