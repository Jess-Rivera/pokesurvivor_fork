---
title: "Bug Buzz keeps 100% Sp. Def -1 held at -1, and rehit 0.5 (Jess)"
date: 2026-10-29
issues: []
area: moves
canonical: "docs/specs/moves/move-intent.md, bug-buzz"
---
## 2026-10-29, Bug Buzz keeps 100% Sp. Def -1 held at -1, and rehit 0.5 (Jess)
The source's 10% chance stays dropped (the 2026-10-24 Option B design): every hit rolls at 100% and the authored foe cap of 1 holds it at -1, so each enemy in the aura is marked once. Damage stays 90 power every 0.5 s (about 180 Power/s per enemy in range); the throughput goes to the slice 6 balance pass. No data change.
Canonical: docs/specs/moves/move-intent.md, bug-buzz

