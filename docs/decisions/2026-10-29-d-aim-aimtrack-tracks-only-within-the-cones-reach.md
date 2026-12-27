---
title: "D-AIM: aimTrack tracks only within the cone's reach (Jess)"
date: 2026-10-29
issues: []
area: moves
canonical: "docs/specs/moves/move-intent.md, flamethrower; docs/specs/moves/move-axis-schema.md, `aimTrack` row"
---
## 2026-10-29, D-AIM: aimTrack tracks only within the cone's reach (Jess)
Flamethrower's sticky target counts as "in range" only within min(range 420, 250 + the enemy's radius), the same limit as its cast gate, not range 420. An enemy past reach is dropped and the nearest within reach re-picked; with none the heading holds. Approved with the 4c-3 plan; built.
Canonical: docs/specs/moves/move-intent.md, flamethrower; docs/specs/moves/move-axis-schema.md, `aimTrack` row

