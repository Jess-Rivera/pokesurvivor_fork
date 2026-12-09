# 102: every tooltip is one Preact tooltip, placed and timed like Base UI's (plan)

Issue: #102 (part of #126; its body holds the goal, done-condition and end-goal test agreed 2026-12-01). Ruling:
decision 2026-12-01-102-tooltips-modelled-on-base-ui. Approved board: tools/library Tooltip page, Unified and Placement
tabs (look, numbers and behaviour). Later: #158 (pin, nested, keyboard into a tooltip), #93 (move tooltip content),
#209 (toasts), #210 (online screens' title tips, deferred), #211 (TYPE_NAME and RARITY_NAME to English). Checked:
"102 - Tooltips on Base UI Plan Check.md" (neutral run, not ready: 2 blockers, 9 should-fix, 5 nits); every finding
is folded in below (the last section maps them).

## What changes, in one picture

```mermaid
flowchart LR
  subgraph Today
    A1["hud-kit-items.js<br/>layer + placeFor<br/>(no edge check)"] --> V1["3 variants<br/>item 300 / detail 558 / plain"]
    T1["~30 browser title= tips<br/>(JS and dev.html)"]
    S1["sheet.js .sh-detail<br/>CSS hover popup"]
    C1["mouse: at once<br/>keys: CursorTip waits 1 s"]
  end
  subgraph After
    P2["lib/behavior/tooltip-layer.js<br/>layer, Base UI placement,<br/>delay + warm window, rest"] --> L2["lib/primitives/tooltip<br/>one look (board)"]
    D2["data-tip on string-built HTML<br/>and dev.html (one listener)"] --> P2
    H2["showTooltip / tooltipHandlers<br/>(same names, now delayed)"] --> P2
    K2["CursorTip, Team grid,<br/>old sheet rows"] --> P2
  end
```

## Checklist (coding-principles)

| Part | Reuses | New | Not built | Where it lives | Size |
|---|---|---|---|---|---|
| Placement | the board's approved placeTooltip (side, flip, across, slide, arrow), ported | none beyond the port | no clipping-ancestor boundary (Jess: the window) | tooltip-layer.js | about 70 lines |
| Layer and timing | today's layer element, tooltipState signal, per-frame follow, anchorScale, hide-when-anchor-gone | open timer, warm window, close-on-leave unless onto the box | no stack, no pin, no keyboard into a tooltip (#158) | tooltip-layer.js, moved out of hud-kit-items.js | hud-kit-items.js shrinks by about 135 lines |
| Look | panel.clean's panel-clean class (edge colour passed as the board does), the Unified colour variables, the HudModule (Michroma) face | one Tooltip piece: name line with optional badge, text lines, arrow | no pin bar or pin and close icons (#158) | lib/primitives/tooltip/tooltip.js and .css | about 60 lines and 80 lines of CSS |
| Title tips | G.T for Spanish data names (TYPE_NAME, RARITY_NAME) | one delegated listener for `data-tip` | online screens (#210); the name tables to English (#211) | tooltip-layer.js | about 20 lines |
| Old sheet popup | G.Sheet.detailOf (the pause menu's move tooltip already uses it); the sheet's existing row listeners | G.Sheet.moveTipOf, shared by pause-pokemon and the sheet | none | js/ui/sheet.js | small |
| Delay setting | settings-ui's settingSliderRow (stores seconds, so saved 0.5 to 2 stay valid) | a value readout on this row; the tooltipDelayMoved flag | none | settings.js, settings-ui.js | a few lines |
| Tests | the tooltip and sheet checks in smoke-ui, smoke-pause-menu, smoke-pause-inventory, smoke-evolve, smoke-catch-detail | one shared check helper (Test) | no new harness | tools/ | |
| Touched-code cleanups | | | | | the variant names and the 'leftOf'/'rightOf'/'centre' place words go (Base UI's names); the Tooltip Delay hint stops saying the mouse shows tooltips at once; Spanish title strings become English; stale mentions of removed classes: tokens.js layer.rotate (.sh-detail), tools/library/fonts.js (hud-overlay.css .hud-tip), css/pause-menu.css comments (.hud-tip.is-detail) |

## Files and what changes

| File | Change |
|---|---|
| js/ui/lib/behavior/tooltip-layer.js (new, G.Lib.TooltipLayer) | The one layer (body's last child, z 1000, click-through) moved from hud-kit-items.js, with the board's approved placement and timing. A frozen TOOLTIP table holds the approved numbers: side top, align center, flip, fallback across 'end', align shift, gap 8, edge padding 5, max text width 300, arrow 8 with padding 5, open 150 ms, close 100 ms, from scale 0.9, warm window 600 ms, close delay 0. Exposes showTooltip, hideTooltip, tooltipHandlers (same names and arguments, see "Request API") and the delegated data-tip listener. Reads G.Settings only when called (it loads before js/core, as menu-cursor does); the board does not load it. |
| js/ui/lib/primitives/tooltip/tooltip.js, tooltip.css (new, G.Lib.Tooltip) | The approved look as a props-only piece: panel-clean body with the 1 px yellow.base edge, name in yellow.base at 20 px, optional name badge (56 x 28, pixelated), white text at 12 on 16 px lines, padding 8 12 10 12, 6 px under the name, the arrow (body fill, edge stroke) on the side facing the anchor, the open and close animation from the arrow's point. Keeps the hud-tip and hud-tip-layer class names so smoke selectors still find them; the box does not carry the hud-text class (its font rules would fight Michroma). |
| js/ui/hud-kit-items.js | The tooltip section goes (moved); it takes the three names from G.Lib.TooltipLayer (checked ready like its other library pieces) and passes them on. ItemGrid's tip stays. |
| js/ui/lib/behavior/menu-cursor.js | CursorTip stops running its own timer and calls showTooltip, which applies the one delay and warm window. The `+get(...) \|\| 1` read goes: 0 means no delay; only a missing or invalid value falls back to the default. |
| js/ui/menu-team-grid.js | Its delegated mouseover keeps calling showTooltip for the cell under the pointer (the same anchor does not restart the timer); its grid mouseleave goes through the layer's leave rule (closes unless the pointer went onto the box) instead of hiding outright. |
| css/hud-overlay.css | The .hud-tip rules (GameFont, hard-coded colours, the three variants) go; tooltip.css replaces them. |
| js/core/settings.js | cursorTooltipDelay default 1 to 0.4 s; a saved 1 s moves to 0.4 s once (decision 3); header lines describe the slider (0 to 2 s, 0.05 steps) and the flag. |
| js/ui/settings-ui.js | The Tooltip Delay choice row becomes settingSliderRow (0 to 200 percent, step 5, so 0 to 2 s in 50 ms). Hint: how long the pointer or the selection cursor rests on something before its tooltip shows. Its value shows beside it (decision 5). |
| Callers' place | Every place argument goes (decision 1): pause-pokemon, pause-inventory, gacha-ui, menu-team-detail, menu-team-evolve, ItemGrid's tipPlace and menu-cursor's tipPlace. Variant arguments go everywhere. |
| js/ui/pause-pokemon.js | Move tooltip content comes from G.Sheet.moveTipOf (the badge stays, #145). |
| js/ui/sheet.js | The .sh-detail popup goes. The sheet's existing row listeners call showTooltip on the hovered move row with moveTipOf's content, and the layer's leave rule on leaving it. The touch tap goes (decision 6). The sheet tabs' title becomes data-tip. Live on the run-end Team summary (scr-team) and the pause fallback. |
| css/style.css | The .sh-detail rules go. |
| title= to data-tip, JS | icons.js (rarity ball, BST stars), portrait.js (Exhausted), menu-dex-grid.js (type, rarity and BST filters; Lead, Roster slot, shiny badges), menu-pokedex.js (move icons and its "moves it can learn" line), menu-team-detail.js (Rename field), menu-team-evolve.js (ready mark), sheet.js (tabs), goals-ui.js (the mission swap button only). |
| title= to data-tip, dev.html | The Main Menu top bar (What's new, Support, Sound, Fullscreen, Settings: 'Novedades', 'Apoyar el proyecto', 'Sonido', 'Pantalla completa', 'Ajustes' become their lang-en English) and the Pokedex toolbar (Region, Ownership, Sort by, Sort direction, Clear all filters: already English). |
| Spanish to English | Literal strings become their lang-en English and each entry goes once nothing else uses it (searched first): the five top bar words above, 'Movimientos que puede aprender' ('Moves it can learn'), 'Cambia esta misión por otra (una vez al día)' (used only at goals-ui). 'Tienes su shiny' has no entry and becomes "You own its shiny". Data names (G.U.TYPE_NAME, G.Copies.RARITY_NAME) stay Spanish tables with other users: the tip sites pass them through G.T, since data-tip is not an attribute i18n rewrites and the layer is translate="no" (#211 makes the tables English). |
| Online screens (not touched) | ui.js sync dot and user pill, social-ui, ranking-ui, mod-ui, and the Public Profile's achievement medals (goals-ui, loaded through G.Social) keep title=: #210. |
| dev.html, tools/library/index.html | dev.html: the two new scripts and the stylesheet, library files before hud-kit-items.js. The board: tooltip.css and tooltip.js only (no behaviour files, as today). |
| Docs | HUD-STYLE.md "Fonts" and the tooltip rules (canonical for the 2026-11-16 and 2026-11-20-155 decisions: Michroma, the box takes the pointer, #102 no longer legacy); the gacha-ui.js header (canonical for 2026-11-17: the delay and the mouse); ONBOARDING.md module map. STATE, TODO, DEVLOG at the close. |

## Request API (the callers' contract)

| Name | Meaning after this slice |
|---|---|
| showTooltip(anchor, content) | Asks for a tooltip on anchor. It opens after the Tooltip Delay, at once (no animation) while one is open or within 600 ms of the last closing. Asking again for the anchor already open or pending does not restart the timer. |
| hideTooltip() | Closes now (a scroll, a redraw, an item picked up, the menu closing), as today. |
| tooltipHandlers(content) | Hover handlers that call showTooltip on enter, and on leave close unless the pointer went onto the box. |
| data-tip="text" | Any element; one listener on the page asks for a tooltip of one white text line on pointer enter. Keys reach these only where a screen's cursor already gives a tipFor. |

## How each piece behaves

| Piece | Rule |
|---|---|
| Close | Esc closes an open tooltip and stops there (decision 2). Leaving the anchor closes it (close delay 0) unless the pointer went onto the tooltip box (a bridge covers the gap); leaving the box closes it unless back onto the anchor. Today's hides stay: scroll, redraw, an item picked up, the menu closing, the anchor gone or hidden. |
| Place | Measured in window pixels: top, flip to bottom, then right then left, slid inside 5 px from the window edge; a tooltip with room nowhere slides inside over its anchor and hides its arrow. Followed every frame as today. |
| Scale | Drawn at its screen's scale as today (a menu stage fitted to the window draws its tooltips fitted), so gap, arrow and text scale with the screen; the edge padding is window pixels. |
| Shape | One shape: as wide as its words up to 300 px of text (narrower when the window is). The pause menu's 558 px move box becomes this shape (taller, narrower). |
| Pointer | The layer stays click-through; only the tooltip box takes the pointer. |

## Test (written first, before the build)

A shared helper (tools/smoke-tooltip-checks.js) used by the existing flows: it hovers an anchor, waits past the delay
(it reads the setting), and checks the box is in .hud-tip-layer, fully inside the window, on the expected side (or the
flipped side when that one has no room), with nothing above it across its box. Timed checks let the warm window lapse
(over 600 ms off every anchor) before they start.

| Check | Where | Before | After |
|---|---|---|---|
| A hovered tooltip waits for the delay (0.4 s), then shows | smoke-ui shopFlow (replaces "the mouse shows it at once") | fail | pass |
| Moving straight to the next anchor shows its tooltip at once (warm window) | shopFlow owned grid | fail | pass |
| Keys: the cursor's tooltip waits the same delay (warm window lapsed first) | shopFlow (the 1 s check reads the setting's value) | pass | pass |
| Delay 0 shows at once | shopFlow, with the setting at 0 | fail (0 reads as 1 s) | pass |
| The helper on one anchor or more per screen: Shop owned, Inventory, Team grid, Team detail Friendship and Fatigue, Evolve, Pokedex move icon and a filter, Missions swap, Main Menu top bar, pause menu (hex, moves, Cards Taken), pause inventory, run-end move row | smoke-ui, smoke-pause-menu, smoke-pause-inventory, smoke-evolve (existing reads moved onto the helper) | some fail (side, edges, delay) | pass |
| Same at a small window (1024 x 576) | smoke-pause-menu and shopFlow rerun the helper | fail | pass |
| No local screen keeps a title= tip (dialog titles and #210's online screens excluded) | smoke-ui: Main Menu, Team, Pokedex, Missions, Shop, Inventory, run-end Team summary | fail | pass |
| No tooltip text is a lang-en.js key (no Spanish shows) | the helper, on every tooltip it reads | pass (i18n rewrites title) | pass |
| Every routed move's tooltip has no undefined or NaN, 55 rows or more with numbers | smoke-ui run section (today reads .sh-detail; moved to moveTipOf) | pass | pass |
| The sheet's move tooltip carries the class badge | smoke-pause-menu (today reads .sh-detail's icon; moved to the hovered layer tooltip) | pass | pass |
| Tooltip Delay is a slider from 0 to 2 s in 0.05 steps, default 0.4, its value shown beside it | smoke-ui settings | fail | pass |
| A store holding 1 s and no flag loads as 0.4 s with the flag set; a store with the flag and 1 s keeps 1 s | smoke-ui settings (localStorage seeded before boot) | fail | pass |
| Esc with a tooltip open closes it and the menu stays; the next Esc goes back | shopFlow | fail | pass |
| Every tooltip opens on top unless top has no room (then the flipped or across side) | the helper (expected side is top everywhere) | fail | pass |
| No tooltip on a catch face | smoke-catch-detail, now reading after the delay | pass | pass (and meaningful) |

## Decisions (Jess, 2026-12-01)

| # | Question | Answer | Where it lands |
|---|---|---|---|
| 1 | Asked side | Top and center for every tooltip, from its own anchor | Every caller's place argument goes (pause-pokemon's hex align and DETAIL_TIP with `beside`, pause-inventory BELOW, gacha-ui OWNED_TIP_PLACE, the 'above' in team detail and evolve); showTooltip and tooltipHandlers drop the place argument |
| 2 | Esc with a tooltip open | Closes the tooltip only; the next Esc goes back | tooltip-layer.js: one capture-phase Esc listener, registered before any screen's, that closes an open tooltip and stops the key there; with no tooltip open it does nothing |
| 3 | Saved 1 s | Moved to 0.4 s once | settings.js: on load, a saved cursorTooltipDelay of exactly 1 becomes 0.4 once, and a new tooltipDelayMoved flag (absent in old stores, read as false) records it, so a player who later picks 1 s keeps it |
| 4 | One-line labels | A white text line, no name | data-tip draws as one text line (the board's BST sample) |
| 5 | Slider readout | Yes | settings-ui.js: the Tooltip Delay row shows its value beside the slider (for example 0.40 s), updated as it moves; the DPS opacity slider is unchanged |
| 6 | Touch tap on the old sheet | Dropped (touch and mobile are not supported: decision 2026-12-01-no-touch-or-mobile-support) | sheet.js: the pointerup toggle goes with .sh-detail |

## Risks

| Risk | Handling |
|---|---|
| A box that takes the pointer can cover the next anchor in a grid (a top tooltip over the row above) | Base UI's behaviour; leaving the box closes it, then the next hover opens at once (warm). Feel-test on the Shop grid and the pause menu moves. |
| Mouse tooltips now wait 0.4 s where they showed at once | The ruling; the slider goes to 0. |
| Top for every tooltip covers what sits above an anchor (the pause menu's move rows, whose tips sat in the gap beside the panel) | The ruling; flip handles the top edge. Feel-test the pause menu moves. |
| The Esc listener eats an Esc a screen needed | It acts only while a tooltip is open; with none open nothing changes. |
| The pause menu's move tooltip changes shape (300 px text instead of the 558 px box) | The approved one shape; content stays until #93. |
| Moving the layer to a new file breaks the load order | Library files load before hud-kit-items.js in dev.html; hud-kit-items checks G.Lib.TooltipLayer.ready like its other library pieces. |
| Spanish showing in a tooltip | Data names through G.T; the "no lang-en key" check on every tooltip read. |
| Michroma's % reads as º/o at 12 px | In the approved look; noted for #93 if it bothers. |

## Plan check findings, folded in

| # | Outcome |
|---|---|
| 1 dev.html title tips | Accepted: dev.html row, Main Menu in the title= check |
| 2 Spanish data names | Accepted: G.T at the tip sites, lang-en key check, #211 |
| 3 Profile medals online | Accepted: out, listed in #210 |
| 4 request API, Team grid | Accepted: Request API section, menu-team-grid row |
| 5 sheet mechanism, touch | Accepted: sheet row; touch dropped (decision 6) |
| 6 .sh-detail checks | Accepted: both moved, in the test table |
| 7 delay in existing checks | Accepted: the helper waits; catch-detail reads after the delay |
| 8 delay 0 | Accepted: menu-cursor row, delay 0 check |
| 9 coverage per screen | Accepted: helper row lists every screen |
| 10 HUD-STYLE, gacha header | Accepted: Docs row |
| 11 lang-en facts | Accepted: corrected in the Spanish row |
| 12 cite the ruling | Accepted: decisions 1 and 3 quote it |
| 13 beside under option b | Accepted: decision 1 names Base UI's anchor option |
| 14 stale class mentions | Accepted: touched-code cleanups |
| 15 board loads | Accepted: dev.html and board row |
| 16 warm window in timed checks | Accepted: Test preamble |

## Built (2026-12-01)

| Where it differs | What and why |
|---|---|
| Request API | hideTooltip(anchor): with an anchor element, only that anchor's open or waiting tooltip closes. CursorTip's cleanup on a key-to-mouse switch cancelled the mouse's waiting tooltip |
| Look file | The positioned wrapper (hud-tip-place) is in G.Lib.Tooltip, since check.js bars markup in the behavior layer; the layer renders it with preact.h |
| Tests | Trimmed at Jess's ask: one smoke-ui tooltipFlow (title= sweep, two Pokedex data-tip hovers, the slider, the 1 s move); no small-window reruns; no Team grid, top bar (hidden by CSS) or Inventory (no tooltips) hovers. Splitting smoke-ui: #213 |
| Touched-code cleanups | Spanish comments in English in the touched files (css/style.css, dev.html, goals-ui.js, icons.js), per the 2026-12-01 i18n rule |
