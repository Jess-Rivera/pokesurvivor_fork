---
title: "#209 toasts replicate Base UI's toast behavior; the look is ours (Jess)"
date: 2026-12-03
issues: [209]
area: ui
canonical: "docs/AI Outputs/Issue-209/209 - Base UI Toast Reference.md (behavior) and the board's Toast page, tools/library (look)."
---
# 2026-12-03: #209 toasts replicate Base UI's toast behavior; the look is ours (Jess)

- G.UI.toast is rebuilt to do what Base UI's toast does, as far as it can (stack, limit 3, upsert by id, pause on hover,
  focus and a background window, enter and exit states, Close and Action, swipe, F6, anchored toasts). Theme and
  styling are ours, worked out on the board's Toast page.
- Toasts are interactive, not click-through (that was the old CSS's choice, never a ruling); a click on one stops there.
- Default timeout 5000 ms (was 2200 ms). Callers that pass a time keep it. Pausing the game does not pause toasts.
- The stack sits bottom left (was bottom centre).
- Anchored toasts last 1500 ms and sit by the button or card refused: shop Unable to Afford and You cannot buy that,
  upgrade refusals, Enter on a dimmed button, Evolve, Bag and Sell refusals, keep-or-sell refusals, settings' bad key.
  An anchor that is redrawn or gone follows Base UI (marked anchor-hidden, timer runs on).
- Supersedes the one-element toast of 2026-11-13-104c-learn-toast-and-shared-toast-look (its look stands until the board).

Canonical: docs/AI Outputs/Issue-209/209 - Base UI Toast Reference.md (behavior) and the board's Toast page, tools/library (look).
