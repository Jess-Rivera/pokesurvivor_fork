---
title: "Main Menu rows and region picker take MenuCursor's rules: no wrap, no cursor with the mouse, WASD in the picker (Jess)"
date: 2026-12-01
issues: [206, 126]
area: ui
canonical: "docs/decisions/2026-12-01-206-main-menu-keys-match-the-other-menus.md"
---
# 2026-12-01: the Main Menu's keys match the other menus (Jess, #206)

When the Main Menu rows and the region picker move onto G.Lib.MenuCursor (#206), they take its rules rather than
keeping their own:
- [Approved] The rows stop at the top and bottom edges (no wrap from Settings to Play or back).
- [Approved] With the mouse, a row lights only while the pointer is on it (decision
  2026-11-17-no-selection-cursor-with-the-mouse); by keys the cursor shows as on the Shop and Team menu.
- [Approved] The region picker takes the arrows and the bound movement keys (decision 2026-11-17-one-menu-key-set) and
  stops at the edges.
- [Approved] With the mouse, no region card lights until one is hovered (the picker takes the rows' mouse rule).
- [Approved] Everything else, including the look, stays as it is until #127 (Main Menu v3.0).

Canonical: this file (the Main Menu has no spec of its own until #127).
