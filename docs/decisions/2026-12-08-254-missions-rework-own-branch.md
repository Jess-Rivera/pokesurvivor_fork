---
title: "#254 missions rework leaves the #239 + #240 slice and gets its own branch; the design direction from the grilling (Jess)"
date: 2026-12-08
issues: [254, 239, 240]
area: ui
canonical: "docs/AI Outputs/Issue-254/254 - Grilling Findings.md (answers M1 to M15, open branches O1 to O13)"
---
# 2026-12-08: #254 missions rework gets its own branch (Jess)

- The slice #239 + #240 MUST NOT do the missions rework. This rule replaces the last point of decision 2026-12-08-239-240-slice-opening. The branch `feature/239-240-settings-goals-library` does UI work only.
- #240 rebuilds the Missions and Achievements screen for the current missions and achievements. The behavior stays the same.
- #254 gets its own branch later. The open branches O1 to O13 MUST have answers before its build plan.
- Design direction (`[Approved]`): a count of runs starts each new set (no clock). Three tiers: `Single-Run Missions`, `Multi-Run Missions` and `Achievements` (names `[Proposed]`). Rerolls cost PokeCoins on a rising curve, and each claim lowers the cost by one step.
- The 13 mission templates and the 30 achievements retire. Each tracked telemetry value MAY become a mission. The goals are count, constraint, build and record goals.

Canonical: docs/AI Outputs/Issue-254/254 - Grilling Findings.md.
