---
title: "#233 feel test: the entry time, the stats box, the selection ring, the field ball, the chips and the box titles (Jess)"
date: 2026-12-06
issues: [233]
area: ui
canonical: "docs/specs/ui/pause-menu.md sections 1 to 5, and the board pages mockups/pause and mockups/in-run-active"
---
# 2026-12-06: #233 feel test rulings (Jess)

| Piece | Ruling |
|---|---|
| Entry | [Approved] Each panel MUST play a 140 ms CRT. Each panel MUST start at a 40 ms step after the panel before it. Thus the 9 panels finish at 460 ms in total. The total MUST stay in the 400 to 500 ms range. The exit is one 140 ms CRT. This ruling replaces the 160 ms, 50 ms and 500 to 600 ms of decision 2026-12-06-233-pause-menu-mockup-rulings. |
| Stats box | [Approved] The pause detail panel MUST use the stats box of the Team menu (`G.MenuTeamDetail.Stats`). The box has the six stat rows, the foot row and the `Hex` toggle. The box MUST open on the rows. The toggle choice MUST hold until the page reloads, as in the Team menu. |
| Stat hex | [Approved] The three-band hex MUST use the size, the place and the grid of the Team hex. It MUST also use the label fonts of the Team hex. The bands keep the pause order: the first type color for level 1, white for the growth, yellow for the cards and run effects. Each band MUST have a 35% fill, as the Team hex. |
| Selection | [Approved] A pause roster face MUST show three parts, from the inside to the outside. The parts are the portrait, the type rim and the `selected` ring. The ring MUST have the width of the type rim and no gap. |
| Field ball | [Approved] The Pokemon on the field MUST show the open frame of the ball that it was caught in. The ball sits on the rim, at the top right of the face. If the copy has no ball, the game MUST show a Poke Ball. The ball MUST show also when that Pokemon is the selected Pokemon. The ball replaces the yellow field rim on the pause roster and `cursor.ring` on the run HUD roster. The ball is 1x on the 96 px pause face and 0.5x on the 48 px run HUD face. |
| Chips | [Approved] On the pause panel only, the right edge of the type chips MUST be under the corner of the top bar (123 px from the right edge of the panel). #234 keeps the change for the other screens. |
| HP bar | [Approved] The pause HP bar MUST be 272 px wide. It ends 12 px before two type chips. The HP numbers stay at the right end of the bar. |
| Titles | [Approved] The titles of Cards Taken and Moves MUST be the title yellow of the menus. |

- Why: Jess played the #233 build and asked for these changes.

Canonical: docs/specs/ui/pause-menu.md sections 1 to 5, and the board pages mockups/pause and mockups/in-run-active.
