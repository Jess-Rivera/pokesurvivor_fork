---
title: "#238 Level-up design: D (A's look at C's size), the separate upgrade badge (Jess)"
date: 2026-12-08
issues: [238]
area: ui
canonical: "tools/library/levelup-mockups.js, design D (mockups/level-up, tab Current)."
---
# 2026-12-08: #238 Level-up design D (Jess)

- The level-up screen uses design D. Design D is the look of design A at the size of design C.
- Design D has three `card.vertical` cards of 320 x 400 px in the window of the run shops.
- The well is 104 px. The card name is 20 px, the description is 15 px, and the family chip is `chip.two`.
- A card icon MUST sit at the center of its well. The upgrade badge is the separate file `upgrade-badge.png`. The screen draws the badge at the same position on each upgrade card. The badge sits at the top-right corner of the well, partly out of the well, and it has an ink outline.
- Pick a Vitamin and the Vitamins step show no badge. A Type Damage card shows the badge.
- `tools/make_upgrade_card_icons.py` MAY move a drawing to the right (`OPTICAL_NUDGE_RIGHT`) if the drawing looks off center. Pierce moves 0.04 of the icon side, and its height does not change.
- The colors are in decision 2026-12-08-238-level-up-card-colors.

Canonical: tools/library/levelup-mockups.js, design D (mockups/level-up, tab Current).
