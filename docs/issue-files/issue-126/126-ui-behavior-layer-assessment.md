# #126: a shared behavior layer for the UI library (assessment, no build)

Asked by Jess 2026-11-30: turn the library's looks into working Preact components, using Base UI as a reference for
behavior, without React and without rebuilding what exists. This is a survey and a proposed strategy only.

## The headline

The library is already Preact and already functional for **looks**. What is missing is a shared **behavior** layer.
Every primitive in `js/ui/lib` is "props only, never game state": it draws a state it is handed. Deciding that state
(where the cursor is, what a key does, when a tooltip opens, what Esc closes) is written again in each screen. That
behavior code is where the duplication is, and it is the part Base UI is a good reference for.

```mermaid
flowchart TB
  T["Tokens<br/>js/ui/lib/tokens/tokens.js<br/>(exists)"] --> P
  P["Looks: G.Lib primitives<br/>button, panel, bar, chip, cursor, modal, field...<br/>(exists, props only)"] --> S
  B["Behavior layer<br/>input mode, cursor navigation, press,<br/>dialog, tooltip, list and dropdown<br/>(NEW: today copied per screen)"] --> S
  S["Screens and composites<br/>pause, team, shop, catch, HUD..."]
  style B stroke-dasharray: 5 5
```

## 1. What exists today

### Looks (js/ui/lib, real Preact pieces the game runs)

| Piece | Status | First or main callers |
|---|---|---|
| tokens (colours, fonts, layers) | Built | everything below |
| pixels (pixel-art shapes, patterns) | Built | every pixel piece |
| button: slanted, rounded, glitch | Built (glitch has its own press and shake animation) | pause, End Run, EV, shops, team |
| panel: pixel, thin, clean, shopCard, card.vertical | Built | shops, team, catch |
| bar: life, timer, exp | Built | HUD kit |
| square: item, grid.item | Built | HUD kit, bags |
| portrait.round (all #167 states) | Built | team, catch, HUD |
| chip.type | Built | team, catch |
| cursor: ring, bar (with the CRT travel hook) | Built | Main Menu Shop, team |
| field: text, dropdown box and list | Built | Shop TMs tab |
| modal.dialog | Built, and G.UI.ask already draws it (so part of #105 is done) | every ask |
| toggle.power | Built | Shop TMs tab |
| well, row.stat, background.mosaic | Built | shop belts, team detail, team menu |
| toast | Style only (toast.css); the logic is in G.UI.toast (js/ui/ui.js) | every screen |

### Looks still only on the board (tools/library, not in js/ui/lib)

| Piece | Note |
|---|---|
| tooltip (hover, pinning, pinned; decision 2026-11-20-155-tooltip-is-panel-clean-yellow-frame-three-states) | Approved look, no primitive. The game has several tooltip versions instead (below). |
| scroll.bar (inputs-draft.js) | Today's ScrollBox lives in the HUD kit. |
| Old B2 cursor corners, SearchBar, ScrollBox | In js/ui/hud-kit.js, not the library. |
| Composites run.hud.* (player area, team slot, team items, top, bond selection, forget move, Move Mart, TR Mart) | Approved on the board; the run screen still draws the older HUD panels. Each is a #126 slice. |

Some board pages draw the real piece through `stories/` (bar, button, modal, panel, portrait, square). Others still
draw a board-only copy. Once a piece is ported, its board page should draw the real piece, so there is one look to
keep up to date, not two.

### Behavior (copied per screen, the duplication)

| Job | Where it is written today |
|---|---|
| Input mode (keys or mouse) | js/ui/hud-kit.js `inputMode` (shared, good) |
| Cursor navigation (arrows, nearest item, areas, home, scroll into view, reveal-first) | js/ui/menu-window-kit.js `createMenuCursor` (Shop, Inventory, Keep or Sell, Team: 4 screens) |
| Cursor navigation, other versions | js/ui/menu.js (Main Menu rows), pause-menu.js (its own focus signals, keys via G.Game), catch-ui.js (its own area, belt and slot focus), hud-kit.js button row, settings-ui.js, shop-balls.js, shop-tms.js |
| Dialog (open, keys, Esc, which answer it opens on, give keys back) | js/ui/ui.js `ask`; pause-menu.js has its own End Run and Destroy asks |
| Tooltips | hud-overlay.js (`showTooltip`, the pause menu's TooltipLayer), menu-window-kit.js (the delayed cursor tip), gacha-ui.js (CursorTip), menu-team*.js, move-info.js, settings-ui.js, browser `title` tips (#102) |
| Press and refuse (Enter, Space, click, the refused shake) | Each button's caller; GlitchButton owns its own animation |

That adds up to about seven ways of moving a cursor and four ways of showing a tooltip. Several decisions
(2026-11-16 to 2026-11-19 on the cursor, input modes, reveal-first and tooltip delay) say "other screens adopt it with
#126". A shared behavior layer is how they adopt it once, not seven times.

## 2. What to take from Base UI (concepts only, no React)

Base UI is a headless library: its parts carry behavior and state, and the looks are yours. That is the split
proposed here, with our looks already done. This is from my knowledge of Base UI; the build plan for each piece will
check that piece's Base UI page first.

| Base UI idea | What it means for us | Adopt? |
|---|---|---|
| Headless parts: behavior without a look | A behavior layer that holds no colours or shapes and drives the existing G.Lib looks | Yes, the core of this proposal |
| State exposed as data attributes (open, disabled, highlighted) | Each piece shows its state as an attribute, so CSS can restyle any state without new props. Keeps "customise every look" | Yes |
| Compound parts (Dialog: root, trigger, popup, close) | A dialog, dropdown or tooltip split into parts a screen arranges as it needs | Yes, where a piece has more than one part |
| Composite (roving focus across a group, arrow keys, wrap, orientation) | The generalised `createMenuCursor` | Yes, but driven by our cursor (next row) |
| Real browser focus as the only focus | Base UI moves DOM focus. Our rules use a drawn cursor: hidden with the mouse, the first key only reveals it, bindable keys, a controller later | No: keep our cursor as the source of truth (an open decision below) |
| focusableWhenDisabled | Our `refused` state: the cursor can rest on it and a press shakes | Already ours; name the match |
| Dialog: initial focus, returning focus, Esc, nothing behind it reacts | `ask`'s rules (opens on the cancel, the keys go back to the screen, a key a menu handles goes no further) | Yes |
| Tooltip provider: delay groups, hover and focus open, one layer on top | The cursor tooltip delay setting, #102 (topmost layer), #158 (pin and nest) | Yes |
| Popups drawn into one top layer (portals) | One layer stack for dialogs, tooltips and toasts, in a set order | Yes |
| Controlled or uncontrolled state | Our pieces stay controlled (the screen owns the state), which fits "props only" | Keep controlled |
| ARIA roles and labels | Cheap to add (role dialog, pressed, expanded), useful for testing as well | An open decision |

## 3. Proposed strategy

1. **Keep the looks exactly as they are.** No restyle, no renames beyond what the slice rule already allows
   (decision 2026-11-21-unify-work-builds-final-building-blocks).
2. **Add a behavior layer beside the looks in js/ui/lib.** It holds no colours or shapes. Its pieces:

   | Behavior piece | Built from (moved, not rewritten) |
   |---|---|
   | input mode | hud-kit.js `inputMode` |
   | cursor navigation (areas, nearest item, reveal-first, home, scroll into view) | menu-window-kit.js `createMenuCursor` |
   | press (Enter, Space, click, refuse) | menu-window-kit.js `CursorButton`, the button callers |
   | dialog (layer, opening answer, Esc, keys handed back) | ui.js `ask` |
   | tooltip (delay, keys delay setting, top layer, pin later) | the cursor tip in menu-window-kit.js and gacha-ui.js, hud-overlay.js's TooltipLayer |
   | list and dropdown (open, choose, close) | menu-window-kit.js `Dropdown` |
   | layer stack (dialog over tooltip over toast, in one order) | new, small; tokens.js already has the z layers |

3. **Move, then migrate.** The first slice moves the shared pieces into the layer with no behavior change, so the four
   createMenuCursor screens and G.UI.ask run as before (the structure-first rule). Then each #126 slice moves its own
   screen's private copy onto the shared layer as it applies the library to that screen.
4. **The board shows behavior too.** A board page can mount a behavior piece with its look, so you can try the keys
   on the board. It stays untested (decision 2026-11-19-155-no-tests-for-the-library-board).
5. **Tests stay where they are.** Behavior-neutral moves are checked by the existing smokes (ui, menu, team, shop,
   catch). A new harness only for genuinely new behavior, such as the layer stack.

```mermaid
flowchart LR
  S1["Slice 1<br/>move input mode, cursor nav,<br/>press, dialog into the layer<br/>(no behavior change)"] --> S2
  S2["Slice 2<br/>tooltip primitive + behavior<br/>(approved look; #102, #158)"] --> S3
  S3["Then per screen<br/>pause, catch, Main Menu, settings,<br/>run HUD composites: each drops<br/>its own copy"]
```

## 4. Risks

| Risk | Handling |
|---|---|
| The pause menu reads keys through G.Game (game-bound keys while paused), not page key events | The navigation piece takes its key source as an input, so the pause menu can keep G.Game's |
| A shared cursor flattens screen rules (Shop tabs never eligible, search bar stops, Q / E tabs) | Keep those as options on the navigation piece, as createMenuCursor already does |
| Screens built with innerHTML (Pokedex grid, goals, run-ui, settings, social and ranking) cannot use Preact pieces | They move when their slice rebuilds them in Preact; social and ranking are js/net-adjacent and stay deferred |
| Two looks to keep in step (board copies and the lib) | Board pages draw the lib piece once it is ported |

## 5. Decisions (Jess, 2026-11-30; decision 2026-11-30-126-ui-behavior-layer)

1. **Cursor model:** our drawn cursor is the source of truth, with the browser's focus kept in step behind it.
2. **Where behavior sits:** split by reach. Behavior local to one piece stays in the piece; behavior that spans
   pieces is the shared layer.
3. **Accessibility:** ARIA roles and states on menus and dialogs as each piece moves over; not on the canvas HUD.
4. **Controller:** its own slice later.
5. **First slice:** the behavior-neutral move.
