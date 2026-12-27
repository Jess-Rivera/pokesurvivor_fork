---
title: "#126 HUD-STYLE.md retires slice by slice; the UI library is the reference (Jess)"
date: 2026-11-30
issues: [126, 61]
area: ui
canonical: "this file."
---
# 2026-11-30: #126 HUD-STYLE.md retires slice by slice; the UI library is the reference (Jess)

- The UI library (tools/library.html, js/ui/lib tokens and primitives) and its decisions are the UI reference.
  HUD-STYLE.md is retired. #61 (the style guide tracker) closed as superseded.
- Where the library or a decision and HUD-STYLE disagree, the library or the decision wins.
- No one-off retirement pass. Each #126 slice moves or drops the HUD-STYLE sections it touches, and their
  dependents (tools/library_doc_colours.js and its board tab, smoke expectations, code comments), as it goes.
  The file is archived once nothing live points at it.
- #126 is a standing tracker for UI work, open until the game ships, with no done-condition of its own.

Superseded in part 2026-12-26 by 2026-12-26-262-repo-restructure-rules: the slice-by-slice retirement. #262 deletes HUD-STYLE.md in one pass. The library-as-reference ruling and the #126 standing-tracker ruling stay.

Canonical: this file.
