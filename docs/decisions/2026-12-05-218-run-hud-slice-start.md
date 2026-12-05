---
title: "#218 run HUD slice start: Next to Roster by default, a clock wipe for the swap shade, and the roster and pocket rules (Jess)"
date: 2026-12-05
issues: [218, 126]
area: ui
canonical: "this file and 2026-12-04-126-run-hud-corners-layout until #218 closes, then docs/HUD-STYLE.md \"Roster, berry bag and run items\"."
---
# 2026-12-05: #218 run HUD slice start: Next to Roster by default, a clock wipe for the swap shade, and the roster and pocket rules (Jess)

- The `DPS Panel Position` option in Settings (`dpsPanelPosition`) holds the four places. A store with no key loads Next to Roster.
- A team of one shows no roster. Next to Roster and Below Roster then put the DPS panel in the roster corner.
- Below Roster sits under the last circle, so the panel drops one circle lower for each new team member.
- The swap shade is a clock wipe. The wipe uncovers the face clockwise from 12 o'clock.
- An empty slot leaves no gap, and each circle keeps its key. A circle with two types keeps the split rim of
  2026-11-20-155-two-type-team-slot-rim-dithered-middle-band. A circle keeps the exhausted arrow.
- A circle has no hover tooltip, because mouse aim (#175) takes the cursor later. Its status chip is the library's
  chip.status at 1 px per art pixel (40 x 17), in the colours of 2026-11-18-155-status-chip-colours.
- Each pocket of 2026-11-20-155-team-items-and-berries-stacked-pixel-pockets-lower-right holds its bought wells in one
  row, icons only. The live trackers wait for the pause menu rework, so no screen shows them until it lands.
- The checks run at 1920 x 1080 only.
- This file answers the two `[Open]` items of 2026-12-04-126-run-hud-corners-layout. docs/AI Outputs/Issue-218/218 -
  Slice Start.md holds the rulings and the end-goal test.

Canonical: this file and 2026-12-04-126-run-hud-corners-layout until #218 closes, then docs/HUD-STYLE.md "Roster, berry
bag and run items".
