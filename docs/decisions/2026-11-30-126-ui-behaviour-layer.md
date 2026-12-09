---
title: "#126 a shared UI behavior layer beside the library's looks: split by reach, our cursor leads browser focus, ARIA on menus (Jess)"
date: 2026-11-30
issues: [126]
area: ui
canonical: "docs/AI Outputs/Issue-126/126 - UI Behavior Layer Assessment.md, until the layer's own file headers hold it."
---
# 2026-11-30: #126 a shared UI behavior layer beside the library's looks (Jess)

- The looks stay as they are (G.Lib, props only). Shared behavior joins them in js/ui/lib, holding no colours or shapes.
  Base UI is a reference for ideas only, never a dependency.
- Split by reach: behavior local to one piece stays in the piece (GlitchButton's press, PowerToggle's flip); behavior
  that spans pieces (input mode, cursor navigation, dialog, tooltip, layer order) is the shared layer.
- Focus: our drawn cursor is the source of truth; the browser's focus is kept in step behind it.
- ARIA roles and states on menus and dialogs as each piece moves over; not on the canvas HUD.
- Controller support waits for its own slice.
- Names: js/ui/lib/behavior/ (American spelling in names) with Input, MenuCursor and Dialog; later pieces are named
  by their job.
- First slice: move the existing shared behavior into the layer with no behavior change; screens migrate per slice.

Canonical: docs/AI Outputs/Issue-126/126 - UI Behavior Layer Assessment.md, until the layer's own file headers hold it.
