---
title: "#218 also rebuilds the bottom panel to the approved #155 look, and the enemy bar takes the new bar.life (Jess)"
date: 2026-12-05
issues: [218, 155, 126]
area: ui
canonical: "this file until #218 closes, then docs/HUD-STYLE.md \"Character info panel\" and \"Enemy name bar\"."
---
# 2026-12-05: #218 also rebuilds the bottom panel to the approved #155 look, and the enemy bar takes the new bar.life (Jess)

- #218 applies the approved #155 look of run.hud.playerActive.area to js/ui/hud-player-panel.js. These decisions apply
  as written: 2026-11-19-155-hud-bar-one-bar-for-hp-and-exp, 2026-11-19-155-player-active-area-aligns-to-the-slots,
  2026-11-20-155-move-slots-dim-the-inactive-and-wells-clear-the-bands,
  2026-11-19-155-chips-one-capsule-status-1px-type-two-scales and 2026-11-18-155-unified-palette.
- The enemy name bar takes 2026-11-19-155-bar-life-keeps-the-b2-background-with-the-new-hp-part and
  2026-11-19-155-bars-unified-and-the-hit-flash too, so both bars share one look and one hit motion.
- A two-type active portrait splits its stroke, the second type on the right half, as the roster circles do.
- Each chip band keeps its fixed place, with two lines always reserved, as today.
- The shared HP, track, Lv and badge colours fold to Unified on every screen. The new bar is bar.hpExp.
- The last two points close the two open items of 2026-11-19-155-player-active-area-aligns-to-the-slots.
- docs/AI Outputs/Issue-218/218 - Slice Start.md "Part 2" holds the rules and the end-goal test.

Canonical: this file until #218 closes, then docs/HUD-STYLE.md "Character info panel" and "Enemy name bar".
