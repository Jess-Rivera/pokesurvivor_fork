# 126b (#206): Main Menu rows and region picker on Preact and MenuCursor (plan)

Issue: #206 (part of #126). Rulings: decision 2026-12-01-206-main-menu-keys-match-the-other-menus,
decision 2026-12-01-spanish-goes-as-we-touch-it. Visual changes wait for #127. Checked: "126b - Main Menu Preact Plan
Check.md" (neutral run); its findings are folded in below; Jess answered its three open points (2026-12-01).

## What changes, in one picture

```mermaid
flowchart LR
  subgraph Today
    H1["dev.html: 8 fixed row buttons<br/>(Spanish labels)"] --> M1["menu.js: own row cursor,<br/>sel class, wrap, own keydown"]
    C1["menu.js: cards built by hand<br/>(innerHTML)"] --> P1["menu.js: own picker keydown<br/>(arrows only, wrap)"]
  end
  subgraph After
    H2["dev.html: empty .bw-list host"] --> R2["menu.js: MainMenuRows (Preact)<br/>English labels"]
    C2["#rg-cards host"] --> K2["menu.js: RegionCards (Preact)"]
    R2 --> MC1["G.Lib.MenuCursor<br/>(rows)"]
    K2 --> MC2["G.Lib.MenuCursor<br/>(picker)"]
  end
```

## Checklist (coding-principles)

| Part | Reuses | New | Not built | Where it lives | Size |
|---|---|---|---|---|---|
| Rows | G.Lib.MenuCursor.create directly (not the kit's createMenuCursor: that adds corners, a scroll margin and tooltips the Main Menu has none of); the HUD kit's html and Preact; today's row actions and CSS classes | one row piece and its row list | no corners, no tooltips, no scrolling | js/ui/menu.js | menu.js is 235 lines today; stays well under 1000 |
| Picker | the same MenuCursor; today's capture listener for clicks off the cards; startRegion | one card piece | no card travel test beyond the edge stop (one open region) | js/ui/menu.js | as above |
| Strings | lang-en.js's English for each string | none | no new lang-en.js entries | js/ui/menu.js, dev.html | about 15 strings |
| dev.html | the #scr-menu, #rg and #rg-cards hosts | none | none | dev.html | 8 buttons removed |
| lang-en.js | none | none | none | js/data/lang-en.js | only entries with no other user removed |
| Smoke | regionFlow and the behavior check in smoke-ui | 4 checks (Test table) | no new harness | tools/smoke-ui.js | |
| Touched-code cleanups | | | | | the dead 'dex' branch in the row press (no data-go="dex" exists) goes; short names (s, st, pend, menuCur, rgCur, rgOpen, b, i, k) get descriptive English names; Spanish comments become English |

## Files and what changes

| File | Change |
|---|---|
| js/ui/menu.js | The 8 rows and the 10 region cards (9 regions plus Random) become Preact pieces drawn into the existing hosts. Two G.Lib.MenuCursor instances (rows, picker) replace select, rowStepOf, rgSelect and both keydown listeners. The row press keeps today's per-row actions (Play, Team, Inventory, Shop, Missions, Friends, Leaderboard, Settings, and the lobby path when a room exists). Every Spanish string in the file becomes its lang-en.js English and every Spanish comment is replaced by an English one. menu.js needs the library (vendored, loaded earlier in dev.html) and keeps no ready:false shape, since about ten callers use G.MenuUI unguarded. |
| dev.html | The 8 row buttons in #scr-menu go; .bw-list stays as the empty host. The Spanish comment becomes English. #rg and #rg-cards stay. |
| js/data/lang-en.js | Entries only the Main Menu used are removed, each searched for any other user first ('Eres invitado...' stays: Settings uses it). |
| css/bw-menu.css | No change: same classes (bw-row, play, sel, rg-card, locked, rg-on). |
| tools/smoke-ui.js | regionFlow updated and extended (Test). |
| ONBOARDING.md | menu.js line in the module map. STATE, TODO, DEVLOG at the slice close. The js/app.min.js rebuild is not part of the slice (built at publish, as for every slice). |

## How each piece behaves

| Piece | Rule |
|---|---|
| Rows cursor | Open while the Main Menu is the top screen and the picker is shut (today's menuOnTop). Every row is eligible; home is Play. Arrows and the bound movement keys move it; it stops at the top and bottom (ruling). Esc does nothing (no other listener acts on Esc while the Main Menu is on top; check finding 11). Left and Right do nothing, as before (Jess, 2026-12-01, found in the build: by centre, Play's wider left margin made Left jump to Play; each row is measured from the right edge the rows share, data-cursor-anchor). |
| Press | Enter and Space click the row's or card's element, as today, so the page's click listener plays its sound (confirm for Play and the cards, click for the others). |
| Rows look | A row carries sel while the rows cursor's cursorOn is that row: by keys the cursor's row, by mouse the hovered row, none when the pointer is off the rows (ruling). While the picker is out, only Play is lit. |
| Rows by mouse | Pointer enter and leave call the cursor's hover, except while the picker is out (today's guard: a dimmed row never lights). A click presses as today. The browser focus event calls hover too (not moveTo, which would unlight the row under a clicking mouse), with the same picker guard. |
| Picker cursor | Open while the picker is out. Eligible: the open cards only; home is the first open card. Arrows and movement keys, no wrap (ruling). Esc plays the back sound and folds the cards. Each opening puts the picker cursor on the first open card and the rows cursor on Play (today's reset). |
| Picker look with the mouse | MenuCursor's rule: no card lights until one is hovered (Jess, 2026-12-01). |
| Picker by mouse | Pointer enter and leave on an open card call hover; a click starts the region. A click off the cards still folds them (the capture listener stays). |
| Key order | The rows' onKey is added where today's rows listener is (before the Team menu's init), the picker's where today's picker listener is (checked: this order is why Enter on Play does not also pick a card). |
| Text from open() | Today open() writes the dex count, the goals line, the Play line and the friends line into the row elements by id. These become values the row piece reads, refreshed on each opening and on the social update. |
| Hooks | Each row keeps data-go and gains data-cursor-id; each open card keeps rg-card and gains data-cursor-id; locked cards keep locked; #rg keeps open. Every existing smoke selector still works. |

## Test (written first, before the build)

| Check | Before build | After build |
|---|---|---|
| regionFlow's current checks (movement keys move the rows like the arrows; Space and Enter press Play; Esc folds; picking starts the run; Space and Enter in a run do nothing to the run) | pass | pass, unchanged |
| New: Down from the bottom row stays on the bottom row, Up from Play stays on Play | fail (wraps) | pass |
| New: with the mouse, after the pointer leaves the rows no row is lit | fail (the last row stays lit) | pass |
| New: a movement key pressed in the picker is handled there (a keydown listener the smoke adds after init never sees it); Enter on the card starts the run | fail (today the movement key passes on) | pass |
| New: the rows show their English text (Play, Missions, Leaderboard...) | pass (the observer translates) | pass (written in English) |

Card travel between several open cards cannot be shown while only Kanto is open; MenuCursor's travel is covered on
the Shop, Inventory and Team menu smokes.

## Risks

| Risk | Handling |
|---|---|
| Spanish-language players now see English on the Main Menu | Accepted: Spanish is being retired (#207). |
| The i18n observer re-translating Preact text | The text is already English; the English-text check above. |
| The Friends and Leaderboard rows open js/net screens | Their actions are moved as they are, never changed (local-first). |
| The first screen the player sees | Every smoke-ui run boots through the menu. |

## Answered (Jess, 2026-12-01)

1. Picker with the mouse: no card lights until one is hovered.
2. GEN_NAMES stays as it is in this slice; its English and the merge with REGION_CARDS are a later cleanup (#208).
3. No identity check: the key checks plus a review that menu.js has no cursor code of its own.

## Done when

menu.js holds no row or picker cursor code of its own, the Test table is green, `node tools/check.js` passes, and
Jess's feel test (keys and mouse) finds only the ruled changes.
