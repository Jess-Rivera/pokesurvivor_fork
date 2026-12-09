---
title: "#126 run HUD layout: compact roster top left, the DPS panel at a chosen place, bags bottom right, the bottom left kept for toasts (Jess)"
date: 2026-12-04
issues: [126, 209]
area: ui
canonical: "this file until the HUD layout slice under #126 applies it; the board's In Run - Active page draws it."
---
# 2026-12-04: #126 run HUD layout: compact roster top left, the DPS panel at a chosen place, bags bottom right, the bottom left kept for toasts (Jess)

- Roster: compact, six 48 px portrait.round circles stacked in the top left (16 px in, 24 px down), key 1 on top and
  never reordered. Each has its key at the top left, a short HP bar under it, a status chip over the circle's foot,
  the swap shade and cursor.ring on the one out now. Names and held items leave the run HUD; the pause menu shows them.
- DPS panel (run.hud.runInfo): today's look at 75%. Its place becomes a setting beside DPS Panel Opacity: Below
  Roster, Next to Roster, Below Weather Notice or Centered Right. [Open] the default place; old saves load it.
- Bags: both pockets in the bottom right at today's places, each with its four wells in one row, the berry pocket
  above. Amends the two-to-a-row wells of 2026-11-20-155-team-items-and-berries-stacked-pixel-pockets-lower-right.
- What may cover what: nothing covers the active panel, the play space round the player or the roster. Toasts draw
  over the DPS panel and the bags, which are optional and shown in full in the pause menu.
- Unchanged: run.hud.worldInfo top right, run.hud.playerActive.area bottom centre.
- Board: tools/library/mockups.js, In Run - Active, "Current" (the tab name was "Trial: roster top left, DPS selectable" until 2026-12-06). Research: docs/AI
  Outputs/Issue-209/209 - HUD Layout Comparables.html.

Canonical: this file until the HUD layout slice under #126 applies it.
