# 126a: move Input, MenuCursor and Dialog into js/ui/lib/behavior (plan, no behavior change)

Issue #186 (part of #126). Decision 2026-11-30-126-ui-behaviour-layer. Assessment: 126 - UI Behavior Layer Assessment.md.
The issue's goal, done-condition and test are agreed; this plan says how. Revised 2026-11-30 after the plan check
(126a - Behavior Layer Move Plan Check.md): every finding verified and taken.

## Shape after the move

```mermaid
flowchart TB
  subgraph lib["js/ui/lib"]
    T[tokens] --> P[primitives: the looks]
    subgraph B["behavior/ (new, no looks, no markup)"]
      I[Input<br/>input mode]
      M[MenuCursor<br/>cursor navigation, refuse,<br/>delayed cursor tip]
      D[Dialog<br/>ask's keys and focus]
    end
  end
  I --> HK[hud-kit.js<br/>passes inputMode on, same name]
  I --> M
  I --> D
  M --> MWK["menu-window-kit.js wrapper<br/>hands in scroll margin, showTooltip, hideTooltip;<br/>adds cornersIf; keeps CURSOR_ROOM"]
  MWK --> S[Shop, Inventory,<br/>Keep or Sell, Team menu]
  D --> ASK[ui.js G.UI.ask<br/>keeps the promise and the drawing]
  P --> ASK
```

## Parts

### A. Input (js/ui/lib/behavior/input.js)

| | |
|---|---|
| Moves | The input mode block from js/ui/hud-kit.js (the page-wide keys or mouse signal, the 6 px jitter rule, its three capture listeners), unchanged. |
| New | G.Lib.Input (the signal). Nothing existing fits: it is the piece being moved. |
| Where it lives | The behavior layer: every cursor screen and the dialog read it (decision: behavior that spans pieces is the shared layer). |
| Reuses | Preact Signals' signal, as today. |
| Old home | hud-kit.js adds G.Lib.Input to its libraryReady gate (as the 155b pieces) and still exports `inputMode` under the same name, so every reader is untouched: catch-ui.js (through G.HudOverlay.kit), menu-team.js, menu-window-kit.js, ui.js, hud-overlay.js. |
| Size | hud-kit.js shrinks 26 lines; input.js about 35. |

### B. MenuCursor (js/ui/lib/behavior/menu-cursor.js)

| | |
|---|---|
| Moves | From js/ui/menu-window-kit.js: createMenuCursor and its helpers (the key tables, the direction reader, the nearest-item step with areas, search stops, named left and right and right anchors, scrolling an item's own scroll box into view, the keys listener with Enter and Space, refusal, Esc, extra keys and a handled key going no further, the delayed cursor tooltip), and `refuse`. |
| New | G.Lib.MenuCursor with `create` (today's createMenuCursor minus cornersIf) and `refuse`. Its options gain three inputs: the scroll margin, showTooltip and hideTooltip. It holds no markup and no look sizes. |
| Where it lives | The behavior layer: four screens share it today, more join per #126 slice. |
| Kit wrapper | menu-window-kit.js keeps publishing `createMenuCursor`: it calls G.Lib.MenuCursor.create with the screen's options plus the scroll margin (CURSOR_ROOM), showTooltip and hideTooltip, then adds `cornersIf` (built from the kit's Cursor corners and G.Lib.Input) to the returned object. The returned object keeps the same ten members, so the four screens and CursorButton, ItemCard, SearchStop and Dropdown (which call cursor.cornersIf) are untouched. |
| Stays in the kit | CURSOR_ROOM (the corners' room, a look size; gacha-ui, inventory-ui, shop-balls and shop-tms read it for layout), CursorButton, ItemCard, SearchStop, Dropdown, the sizes. CursorButton reads refuse from G.Lib.MenuCursor. The kit's ready gate adds G.Lib.MenuCursor. |
| Not folded | The screens' own refuse functions (keep-sell-ui, menu-upgrades, menu-team-bag, menu-team-sell) stay: they differ (a bad-news tone, a return value, a mapped table). |
| Reuses | G.Input bindings, G.Settings (the tooltip delay), G.Audio, G.UI.toast, G.Lib.Input, all as today. |
| Size | menu-window-kit.js from 540 to about 320 lines; menu-cursor.js about 240. |

### C. Dialog (js/ui/lib/behavior/dialog.js)

| | |
|---|---|
| Moves | Out of G.UI.ask in js/ui/ui.js: the focus index and its clamp, whether focus shows, reveal-first after the mouse, arrows, Enter and Space, Esc as cancel, the sounds (hover on a move, confirm on the confirm, click on the back-out), adding and removing the capture key listener, and stopping the key there. |
| New | G.Lib.Dialog with one `open` call. It takes the number of buttons, the opening index, a redraw callback and an answer callback. It gives back the focus, whether focus shows, moveTo and press (the drawing's onHover and onPress route through these) and a stop. |
| Kept exactly | The mouse effect's condition moves unchanged with inputMode read first, so the effect always subscribes to it (a Signals effect follows only what its first run reads), and the redraw inside it still runs untracked. |
| Stays in ask | The promise and its answer, a second ask cancelling the first, which answer it opens on (from intent and noCancel), showing and hiding scr-ask, fitting the stage, the button list and labels, the part ids the smokes read, and drawing G.Lib.Modal.ModalDialog. done keeps its order: stop (the mouse effect and the key listener), hide scr-ask, resolve. ask reads G.Lib.Dialog at call time, as it already reads G.Lib.Modal. |
| Where it lives | The behavior layer: the pause menu's asks and future dialogs join it in later slices. |
| Size | ui.js shrinks about 50 lines; dialog.js about 80. |

### D. Load order and wiring

| File | Change |
|---|---|
| dev.html | Three script tags after the last primitive (mosaic.js), inside the build block, in the order input, menu-cursor, dialog. |
| tools/ui-library.html | Deleted (Jess, 2026-11-30): the old #147 one-page library loaded the kit files itself and is replaced by the board. ONBOARDING and HUD-STYLE now point at tools/library/index.html, which loads only the primitives and needs nothing. |
| js/main.js NEED | No change: 'Lib' is already there. Each piece returns `ready: false` without Preact. |
| tools/build.js | No change: it reads the dev.html block. |
| Rule | The behavior files read G.Input, G.Settings, G.Audio and G.UI only at call time, never at load: the library block loads before js/core. |

### E. Tests

| Where | Change |
|---|---|
| tools/smoke-ui.js | One added check: G.HudKit.inputMode is G.Lib.Input's own signal, and G.Lib.MenuCursor and G.Lib.Dialog are ready. |
| tools/check.js | One added rule over js/ui/lib/behavior/: no six-digit hex colour (the match library_doc_colours.js uses), no G.Tokens read, no html tagged template (widening approved by Jess 2026-11-30). |
| tools/smoke-ui.js askFlow | One added case (Jess 2026-11-30): an ask opened while already in mouse mode; an arrow reveals the focus, the mouse moves, the focus hides again. |
| tools/check.js, second half | The old homes no longer hold the moved code: menu-window-kit.js defines no direction reader or nearest-item step, hud-kit.js no jitter rule, ui.js's ask adds no keydown listener. This proves "the old homes only pass them on" for all three, which the identity check alone proves only for Input. |
| Unchanged, must pass | smoke-ui (its askFlow already covers the ask's arrows, reveal-first, Space, Esc, a second ask and the notice), smoke-team-menu-keys, smoke-keep-sell, smoke-berry-slots, smoke-evolve, smoke-catch-detail, smoke-pause-menu, then npm run format. |

## Not built
- The other cursor copies (pause, catch, Main Menu rows, Settings, shop-balls, shop-tms): later #126 slices.
- Browser focus kept in step, ARIA, the tooltip piece, controller input: later slices (decision 2026-11-30-126-ui-behaviour-layer).
- The board's modal draft (tools/library/modal-draft.js) keeps its own copy of the input mode and reveal-first rules
  until the board gets a behavior page.

## Touched-code cleanups
- The headers of hud-kit.js and menu-window-kit.js stop listing the input mode and createMenuCursor as theirs and say
  where they live now. The comments that move say where they now live. Callers' "the kit's inputMode" comments stay
  true, since the kit still passes it on.

## Risks
| Risk | Handling |
|---|---|
| G.Lib.Input sits beside G.Input (key bindings, js/core). Different jobs, similar names. | Each file's header says which is which. Rename later if it confuses. |
| Input's three capture listeners now register before audio.js's capture keydown unlock instead of after. | Harmless: neither reads the other (a key setting 'keys' plays nothing; the ask effect acts only on 'mouse'). Screens' bubble listeners and ask's capture listener still register after Input. |
| The menu screens add their key listener after menu.js's; the order is part of the behavior. | Each screen still adds it in its own init; only where onKey's code lives changes. |
| The Dialog effect's subscription: swapping the two tests in its condition would stop it hearing the mouse for an ask opened in mouse mode. | Moved unchanged (see C), and askFlow's added mouse-mode case (E) catches it. |
