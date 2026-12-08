---
title: "#239 Settings design: layout A, a cycler for more than 2 values, toggle buttons for 2, new tab and slider pieces, Q and E change the tab (Jess)"
date: 2026-12-08
issues: [239]
area: ui
canonical: "The board pages mockups/settings, primitives/sliders, primitives/toggle-buttons and primitives/tabs (tools/library)"
---
# 2026-12-08: #239 Settings design (Jess)

- Layout A: the tab rail on the left, one column of rows, the hint box on the right. Back has no key mark.
- A setting that has more than 2 values MUST be a cycler. A setting that has 2 values MUST be a toggle button group. A setting that is on or off MUST stay `toggle.power`.
- `button.glitch` is the action button only. Thus the slice adds three pieces: `slider.track`, `toggle.button` (look A, segmented) and `tab.rail` (look A, raised).
- `toggle.button` change: the teal fill closes to a line, slides to the new value and opens there. `tab.rail` change: the gray body of the old tab moves into the teal bar and the bar closes. The new bar opens and the gray body moves to the right edge of the new tab. Both MUST be fast (the draft times are on the board).
- Keys: Q and E change the tab. Up and Down move between rows.
- The screen MUST NOT show the Touch section (#212). The build plan states how.

Canonical: the board pages mockups/settings, primitives/sliders, primitives/toggle-buttons and primitives/tabs.
