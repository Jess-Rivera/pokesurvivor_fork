---
title: "#209 toasts drop swipe to dismiss; pausing the run holds their timers (Jess)"
date: 2026-12-04
issues: [209]
area: ui
canonical: "docs/AI Outputs/Issue-209/209 - Base UI Toast Reference.md (until the slice closes into docs/HUD-STYLE.md \"Toasts\")."
---
# 2026-12-04: #209 toasts drop swipe to dismiss; pausing the run holds their timers (Jess)

- No swipe to dismiss. The game has no touch or mobile support (2026-12-01-no-touch-or-mobile-support). A toast
  closes on its timer, its Close button, or Escape while it has focus.
- Pausing the run holds every toast timer; resuming continues each with the time it had left. Hover, focus and a
  background window still pause them as before.
- [Open] Which stops hold them (the pause menu only, or also the level-up draft and the choice screens), and whether a
  toast raised while the run is stopped (a pause menu refusal) runs its timer or holds too.
- Supersedes two lines of 2026-12-03-209-toasts-replicate-base-ui: swipe in its behavior list, and "Pausing the game
  does not pause toasts".

Canonical: docs/AI Outputs/Issue-209/209 - Base UI Toast Reference.md.
