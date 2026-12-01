---
title: "tooltips behave like Base UI's, full move details allowed (Jess)"
date: 2026-12-01
issues: [102, 126]
area: ui
canonical: "tools/library/tooltip-draft.js (Placement tab) until approved; then the game's tooltip layer header."
---
# 2026-12-01: tooltips behave like Base UI's (Jess)

- Every part follows Base UI's tooltip (base-ui.com, v1.9), placement included: a tooltip opens on its asked side
  (top by default), flips to the other side when that one has no room, and slides along the edge to stay inside the
  window. This replaces each screen picking its own side, and Jess's centre-facing rule from earlier the same day.
- The rest, also Base UI's: one open delay for mouse and keys (supersedes 2026-11-17's "the mouse shows them at
  once"), 400 ms by default; the Tooltip Delay setting becomes a slider from 0 to 2 s in 50 ms steps. A 600 ms warm
  window where the next tooltip opens instantly, edge padding, an arrow at the anchor, a short open and close
  animation, a pointer may rest on the tooltip, one shape sized by its content up to a max width. Numbers are tuned on the board. One difference: Base UI keeps
  tooltips to short labels, but ours carry full move details where they apply.
- Where: the one tooltip layer (2026-11-16) stays, on top of everything; edges are the window's (Base UI keeps inside
  clipping ancestors; Jess keeps the window). The layer stays click-through, but the tooltip box itself now takes the
  pointer so it can be rested on (supersedes 2026-11-16's "never catching the pointer" for the box).
- Every tooltip in local screens is the Preact tooltip: browser title tips and CSS hover popups go. Online screens wait.
- The look is the board's tooltip (2026-11-20-155-tooltip-is-panel-clean-yellow-frame-three-states) once Jess approves
  it there (approved 2026-12-01: Unified tab and Placement tab); it ships in this slice. Pin and nested tooltips (#158)
  come later.
- Plan answers (Jess, 2026-12-01): every tooltip asks top and center from its own anchor; Esc closes an open tooltip
  first, the next Esc goes back; a saved 1 s delay moves to 0.4 s once; a one-line label is a white text line; the
  slider shows its value; no touch tap (decision 2026-12-01-no-touch-or-mobile-support).

Canonical: tools/library/tooltip-draft.js (Placement tab) until approved; then the game's tooltip layer header.
