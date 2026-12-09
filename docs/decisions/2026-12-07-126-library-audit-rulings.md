---
title: "#126 Library audit rulings: remove Pokedex, News and Support, canvas HUD in scope (Jess)"
date: 2026-12-07
issues: [126, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 212]
area: ui
canonical: "this file."
---
# 2026-12-07: #126 Library audit rulings (Jess)

- The 2026-12-07 library audit (docs/AI Outputs/Issue-126/126 - Library Audit.md) found legacy screens that had no issue. Each gap became an issue under #126 (#238 to #244).
- The old Pokedex screen (#scr-dex) goes. The Team menu's Pokedex tab replaces it (#241). It MUST NOT get a library rebuild.
- The News (#scr-news) and Support (#scr-support) screens go (#242). They MUST NOT get a library rebuild.
- The canvas HUD arrows, labels and Silver in `js/ui/hud.js` are in #126 scope (#244).
- Level-up (#238), Settings (#239), and Missions and Achievements (#240) get library rebuilds. The bond pink becomes a token (#243).
- The start screen (#245, local path only) and the starter choice (#246) are on the #126 list. The account half of the start screen waits for the cloud phase (#249, deferred).
- The layout editor for touch buttons (`js/ui/layout-ui.js`) gets no rebuild. #212 removes it.

Canonical: this file.
