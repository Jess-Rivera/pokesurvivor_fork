---
title: "#209 the toast stack sits bottom left on every screen, a run included (Jess)"
date: 2026-12-04
issues: [209]
area: ui
canonical: "docs/AI Outputs/Issue-209/209 - Base UI Toast Reference.md (behavior) and the board's Toast page, tools/library (look)."
---
# 2026-12-04: #209 the toast stack sits bottom left on every screen, a run included (Jess)

- The stack sits bottom left, 30 px in, on every screen. A run gets no lifted or moved stack. Why: a kind of message
  keeps one place, so the eye knows where to look.
- The run HUD makes room for it: 2026-12-04-126-run-hud-corners-layout leaves the bottom left with no HUD piece.
  Until that lands, in-run toasts cover today's lower roster rows.
- Where a toast meets the DPS panel or the bags, the toast draws on top.
- Answers decision 1 of docs/AI Outputs/Issue-209/209 - Blast Radius.md. Adds to 2026-12-03-209-toasts-replicate-base-ui.

Canonical: docs/AI Outputs/Issue-209/209 - Base UI Toast Reference.md (behavior) and the board's Toast page, tools/library (look).
