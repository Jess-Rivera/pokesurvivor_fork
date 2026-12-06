---
title: "#233 a full screen mockup on the board gets Jess's approval before the game code changes (Jess)"
date: 2026-12-06
issues: [233, 126]
area: ui
canonical: "this file."
---
# 2026-12-06: #233 full screen mockups are approved before code (Jess)

- [Approved] A screen that #126 rebuilds MAY get a full screen mockup in the board group "Full Screen Mockups" (`tools/library/board.js`).
- [Approved] If a screen has a full screen mockup, Jess MUST approve the mockup before the game code of the screen changes.
- [Approved] A full screen mockup MUST use the board primitives and composites. If the screen needs a new piece, the board MUST get the piece as a composite page first.
- This file replaces the `pause.*` part of 2026-11-21-155-board-ends-at-primitives. The other parts of that decision stay.
- Why: a full screen mockup lets Jess approve the layout before the build. Thus a layout change does not cost a second build.

Canonical: this file.
