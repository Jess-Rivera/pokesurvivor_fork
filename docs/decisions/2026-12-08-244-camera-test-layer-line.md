---
title: "The camera test sets the layer line: the world renderer draws what moves with the camera, the Preact HUD overlay draws what is fixed to the screen (Jess)"
date: 2026-12-08
issues: [244, 256, 126, 216]
area: ui
canonical: "this file"
---
# 2026-12-08: the camera test sets the layer line (Jess)

- `[Approved]` The camera test: if an item moves when the camera moves, the world renderer MUST draw it. If an item stays fixed on the screen, the Preact HUD overlay MUST draw it. Menus and screens stay in Preact and HTML.
- The world renderer is Canvas 2D now and PixiJS after #256. Information on the world layer (damage numbers, name tags, "!" markers, roof labels, wayfinder arrows) MUST use only `G.Tokens` colors and fonts.
- Results of the test: the wayfinder arrows and their labels stay on the canvas. The rescue arrow uses `color.type.grass.*`. The non-gym boss bar, the gym and elite enrage lines and the off-screen shiny glints go to the overlay (#257). The clock, weather, gym bar, pips and elite bar are on the overlay now, and their canvas fallbacks go in #216.
- PixiJS MUST NOT draw the HUD or the menus. Reasons: the UI library (#126) is Preact and CSS, the browser gives text layout and input, and most smokes read the DOM.
- #244 does the canvas-and-tokens option. The labels do not move to the overlay. Silver stays on the canvas until #216.

Canonical: this file.
