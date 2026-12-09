---
title: "G.Copies code uses full field names; the save stays compact and G.Copies converts at load and write (Jess)"
date: 2026-12-04
issues: [219]
area: engine
canonical: "pokebox-plan, \"Saved form\""
---
# 2026-12-04: Copies use full names in code, compact only in the save (Jess)

- [Approved] All game code, copies.js included, reads and writes a copy by full descriptive field names (`copy.locked`,
  not `c.l`).
- [Approved] The saved form stays compact as pokebox-plan "Saved form" describes it (one-letter keys, defaults left
  out, packed values). G.Copies converts compact to full when the save loads and full to compact when it is written.
- [Approved] The one-letter keys were chosen for save size (a fresh copy is 108 bytes compact, 304 written in full),
  not for save compatibility. Save compatibility comes second to good code while the game is in early access.

Refines pokebox-plan "Saved form": the compact form exists only in the saved data, and copies.js no longer edits it
directly.
