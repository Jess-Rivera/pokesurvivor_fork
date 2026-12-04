---
title: "#209 the toast box is English-only, its local Spanish callers become English; no toast key (Jess)"
date: 2026-12-04
issues: [209]
area: ui
canonical: "docs/AI Outputs/Issue-209/209 - Base UI Toast Reference.md (behavior) and the board's Toast page, tools/library (look)."
---
# 2026-12-04: #209 the toast box is English-only, its local Spanish callers become English; no toast key (Jess)

- The toast layer is marked translate="no", as the tooltip layer is. The local toasts that still pass Spanish (the
  missions reward, the crash notice, the update countdown) become their lang-en.js English in #209, and their
  lang-en.js entries go. Toasts on deferred or retiring screens (co-op, account, login, ranking, touch layout) show
  their Spanish until their phase.
- No toast key: Base UI's F6 is not built and F6 stays bindable. A toast takes focus only by a click; Tab stays the
  game's (input.js cancels it outside a text field, and in a run it is cycle-next). Escape on a focused toast closes
  it (amended 2026-12-04 after the plan recheck: the first wording said Tab).

Canonical: docs/AI Outputs/Issue-209/209 - Base UI Toast Reference.md (behavior) and the board's Toast page, tools/library (look).
