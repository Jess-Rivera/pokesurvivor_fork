---
title: "#233 the pause menu mockup: the layout, the CRT entry, the selected roster look and the two dialogs (Jess)"
date: 2026-12-06
issues: [233, 227]
area: ui
canonical: "assets/excalidraw/new-pause-menu.excalidraw (the layout and the notes), then the board page mockups/pause after Jess approves it"
---
# 2026-12-06: #233 pause menu mockup rulings (Jess)

| Piece | Ruling |
|---|---|
| Board | [Approved] The pause menu MUST get the full screen mockup `mockups/pause`. The board MUST get the Team Menu detail panel as the new composite `main.team.detail` in the group "Menus" first. Its inner boxes MUST be props, so that the pause menu can show a subset. The HP bar, Cards Taken and the Q and E arrows MUST also be props of `main.team.detail`. The backdrop of `mockups/pause` MUST be plain. |
| Layout | [Approved] The four columns MUST be centered on the screen: the roster, the detail panel, the middle column and `pause.runInfoDetailed`. The held item square MUST stay outside the detail panel, at the top of the middle column. |
| Bags | [Approved] The berry pocket MUST be above the team items pocket, as on the run screen. |
| Name | [Approved] The pause Run Info panel MUST be the composite `pause.runInfoDetailed` in the board group "Menus". `run.hud.runInfo` stays the DPS and Upgrades panel. The Selected Pokemon Run Stats panel MUST be the composite `pause.pokemonRunStats` in the same group. |
| Roster | [Approved] The selected Pokemon MUST show the `selected` rim and shimmer. Q MUST select the previous Pokemon (up). E MUST select the next Pokemon (down). |
| Entry | [Approved] Each panel MUST come in by the CRT ease-in, 160 ms for each panel. The button panel MUST be first. The other panels MUST follow in a random order, and their animations MUST overlap. Each panel MUST start 50 ms after the panel before it. Each piece of the middle column is a separate panel. Thus the 9 panels finish at 560 ms. The total MUST stay between 500 ms and 600 ms. |
| Exit | [Approved] All panels MUST play the CRT ease-in in reverse at the same time. |
| End Run | [Approved] `modal.dialog.negative`, title "End Run?", confirm "End Run", back-out "Cancel". Note: "You will lose any EVs earned and Pokemon caught, including the Poke Balls used." |
| Trash | [Approved] If the Trash pocket holds items, Resume MUST open `modal.dialog.negative`. Title "Destroy Items?", body "Items in Trash Pocket will be destroyed.", confirm "Destroy Items". The note MUST list the item names, separated by commas. |
| Ball | [Approved] The Poke Ball and its slide animations MUST go. |

- [Approved] The board copy of `main.team.detail` is an approximation for the mockup. The game build MUST match the Team menu panel in the game (`js/ui/menu-team-detail.js`), not the board copy.
- Open: the held item square MAY get its own `panel.pixel` bag.
- Why: Jess drew the layout in the mockup. These rulings settle the questions that the mockup left open.

Canonical: assets/excalidraw/new-pause-menu.excalidraw (the layout and the notes), then the board page mockups/pause after Jess approves it.
