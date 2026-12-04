---
title: "#209 anchored toasts run on under the stack's pause; a closed toast ends, then is removed (Jess)"
date: 2026-12-04
issues: [209]
area: ui
canonical: "docs/AI Outputs/Issue-209/209 - Base UI Toast Reference.md (behavior) and the board's Toast page, tools/library (look)."
---
# 2026-12-04: #209 anchored toasts run on under the stack's pause; a closed toast ends, then is removed (Jess)

- The stack's own pause (hover, focus, a background window) stops only stacked toasts. An anchored refusal keeps
  running under it; the run's hold still stops both.
- Closing a toast marks it ending, so its exit plays, and it is removed once the exit has played (the store's
  close and remove, js/ui/lib/behavior/toast-store.js). An id that is ending can open again as a new toast.
- Why: both were built into the #209 store before a ruling and are kept as built.

Canonical: docs/AI Outputs/Issue-209/209 - Base UI Toast Reference.md (behavior) and the board's Toast page, tools/library (look).
