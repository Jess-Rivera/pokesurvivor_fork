# #126 Library audit: screens that do not use the UI library (2026-12-07)

## Method

- The audit is a static code audit. It did not open the game.
- For each `#scr-*` section in `dev.html`, the audit found the file that draws it.
- A screen is "library" when its file draws Preact components from `G.Lib` or from a kit on top of `G.Lib` (`G.HudKit`, `G.MenuWindowKit`, `G.RunShopKit`).
- A screen is "legacy" when its file writes `innerHTML` strings that use the `css/style.css` classes (`box`, `btn`, `gold`, `sub`).
- "Check" means that the audit did not check that the player can open the screen today.

```mermaid
flowchart LR
  A[30 scr sections] --> L[Library: 12 groups]
  A --> G[Legacy, local: 12]
  A --> D[Legacy, online: deferred]
  G --> I[Issue open: 3]
  G --> N[No issue: 9]
```

## 1. Library screens (no action)

| Screen | Files |
|---|---|
| End Run, EV screen (#236) | `end-run.js`, `ev-screen.js` |
| Pause menu, all tabs, Run Review | `pause-menu.js`, `pause-pokemon.js`, `pause-inventory.js`, `pause-run-info.js` |
| Team menu (`#scr-roster`) | `menu-team*.js` |
| Main Menu Shop (`#scr-gacha`) | `gacha-ui.js`, `shop-balls.js`, `shop-tms.js` |
| Main Menu Inventory (`#scr-inventory`) | `inventory-ui.js` |
| Upgrades | `menu-upgrades.js` |
| Keep or Sell (`#scr-keepsell`) | `keep-sell-ui.js` |
| Catch (`#scr-catch`) | `catch-ui.js` |
| Run shops (`#scr-shop`) | `shop-ui.js`, `run-shop-kit.js` |
| HTML HUD panels | `hud-*-panel.js`, `hud-kit*.js` |
| `G.UI.ask` dialog | `G.Lib.Modal.ModalDialog` |
| Main Menu (`#scr-menu`) | `menu.js`. It uses `G.Lib.MenuCursor`, but `menu-stats` is an `innerHTML` string. #127 (Main Menu v3.0) owns the rebuild. |

## 2. Legacy screens in the local game

| Screen | File | Issue | Notes |
|---|---|---|---|
| Level-up (`#scr-levelup`) | `run-ui.js` (`renderCards`) | None | #232 changes only the Reroll button. No issue rebuilds the screen. The player sees this screen in every run. |
| Bond pick (`#scr-bond`) | `run-ui.js` (`renderBond`) | #222 | Under #105. |
| Item choice (`#scr-item`) | `run-ui.js` | #221 | Under #105. Overlaps #183. |
| Dim behind `G.UI.ask` (`#scr-ask`) | `ui.js` | #105 | A bullet in #105, not a separate issue. |
| Settings (`#scr-settings`) | `settings-ui.js`, `css/bw-settings.css` | None | Old Black/White look. Only the refusal toast uses `G.Lib.MenuCursor`. The player opens it from the menu and from pause. |
| Pokedex (`#scr-dex`) | `menu-pokedex.js`, `menu-dex-grid.js` | None | `innerHTML` filters and grid. Check: the Team menu has its own grid (`menu-team-grid.js`). |
| Missions and Achievements (`#scr-goals`) | `goals-ui.js` | None | `innerHTML`. Spanish strings ("Elegir", "Elige el favorito"). |
| News (`#scr-news`) | `news-ui.js` | None | Spanish label "Novedades". Reads `G.CHANGELOG`. |
| Support (`#scr-support`) | `support-ui.js` | None | Spanish label "Apoyar". Ko-fi link of the original owner. #207 may remove it. |
| Starters (`#scr-starters`) | `test.js` | None | Check. |
| Layout editor | `layout-ui.js` | None | Old `btn` classes. Check. |
| End Run fallback (`#scr-over`) and its team view (`#scr-team`) | `run-ui.js`, `sheet.js` | None | Runs only when the overlay is not ready. Then `G.Sheet` draws the old team sheet. #216 asks for a check that the overlay mounts. After #216, the fallback may become dead code. |

Developer screens, out of scope: `#scr-test`, `#scr-result`, `#scr-legal`. The audit did not check if these screens ship.

## 3. Legacy online screens (deferred, MUST NOT change)

`#scr-login`, `#scr-recover`, `#scr-nick`, `#scr-friends`, `#scr-lobby`, `#scr-rank`, `#scr-mod`, and the public profile in `goals-ui.js` (`#scr-profile`). #210 holds only their title tips. These screens wait for the cloud phase.

## 4. Smaller drift inside library screens

| Item | Location | Notes |
|---|---|---|
| Inline color, not a token | `pause-pokemon.js` `BOND_PINK = '#ff8ad8'` | No issue. HUD-STYLE `[Open]` item "Psychic rim against the bond pink" is related. |
| Inline color, not a token | `gacha-ui.js` `BERRY_POCKET_RIM`, `POCKET_BODY` | TODO small idea: `color.rim.pocketBerries`. |
| Old button class names | `css/style.css` and callers | #156. |
| Canvas HUD | `hud.js`: `wayfindingLabel`, `floatArrow`, `drawSilver`, fallback `drawHpStrip`, `drawTeam`, `drawBerryBag`, `drawBuffs` | Canvas, not DOM. The library has no canvas text style. Jess decides if the world labels are in scope. |

## 5. Gaps and their issues (Jess, 2026-12-07)

Decision 2026-12-07-126-library-audit-rulings holds the rulings.

| Gap | Issue |
|---|---|
| Level-up rebuild | #238 |
| Settings rebuild | #239 |
| Missions and Achievements rebuild | #240 |
| Pokedex removal | #241 |
| News and Support removal | #242 |
| `BOND_PINK` to a token | #243 |
| Canvas HUD arrows, labels and Silver | #244 |
| Start screen (`#scr-login`), local path | #245 |
| Account half of the start screen (cloud phase) | #249 (deferred) |
| Starter choice (`#scr-starters`) | #246 |
| Old personality test (`#scr-test`, `#scr-result`) removal | #247 |
| End Run fallback and `G.Sheet` removal after #216 | #248 |
| Layout editor (touch) | #212 removes it |
| Legal page (`#scr-legal`) | In the #245 slice (it opens from the start screen) |
