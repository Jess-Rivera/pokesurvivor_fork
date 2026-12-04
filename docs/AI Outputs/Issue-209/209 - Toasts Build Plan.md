# #209 Toasts: Build Plan

Date: 2026-12-04, work (Quick). For Jess's approval. No code. Written from the scope check in
"209 - Blast Radius.md" (same folder) and a targeted read of every file below. Rulings:
2026-12-03-209-toasts-replicate-base-ui, 2026-12-04-209-toasts-bottom-left-everywhere,
2026-12-04-209-no-swipe-pause-holds-toasts. Behavior reference: "209 - Base UI Toast Reference.md" and the board's
Toast page (tools/library, Primitives > Toast, Live tab). Look: the board's Toast page, approved 2026-12-03.

## Shape
```mermaid
flowchart LR
  callers["~79 callers<br/>G.UI.toast(text, ms, tone, options)"] -->|"text, time, tone, id, anchor"| ui["ui.js toast() and closeToast()<br/>(thin hand-off)"]
  refusals["refusal sites<br/>(MenuCursor.refuse, CursorButton, the screens' refuse)"] -->|"the refused button"| ui
  game["game.js frame()"] -->|"run stopped or running"| ui
  ui -->|"add, close, hold"| layer["G.Lib.ToastLayer (new)<br/>the two viewports, pause rules, keys"]
  layer -->|"rules and timers"| store["G.Lib.ToastStore (new)<br/>pure: limit, upsert, timers, holds"]
  layer -->|"draws each toast"| look["G.Lib.Toast (new)<br/>Title, Description, Action, Close"]
  layer -->|"anchored: placement and stage scale"| tip["G.Lib.TooltipLayer<br/>(exports two of its functions)"]
```

## Part A: the store (new file js/ui/lib/behavior/toast-store.js, G.Lib.ToastStore)
- What: the rules with no screen in them, after Base UI's store.ts. Add a toast (text, title, tone, timeout, id,
  whether it is anchored and whether its anchor was there), and adding an id that is already open updates it in place
  and restarts its timer (upsert). Close by id. The limit (3): past it the oldest open toasts are marked limited,
  kept but hidden, and come back as newer ones close. A 0 timeout stays until closed. An anchored toast whose anchor was
  gone at add becomes a stacked one.
- Timers: each toast keeps the time it has left. Two separate reasons stop a timer, and it runs only while neither
  applies: the stack's pause (hover, focus, a background window) and the run's hold. The run's hold marks the toasts
  open at that moment; a toast added during the hold is not marked and runs (ruling 2026-12-04). Releasing the hold
  resumes only the marked ones, and only if the stack is not paused for its own reason.
- The clock and the timer scheduler are passed in, so the harness drives fake time in Node.
- Why its own file: the harnesses load a file in Node with no Preact (docs/proposals/ui-readers-harness.js is the
  pattern), and tooltip-layer.js returns `ready: false` when Preact is missing, so rules inside the layer could not be
  tested offline. One file, one job.

## Part B: the look (new file js/ui/lib/primitives/toast/toast.js, G.Lib.Toast)
- The board's look, approved: panel.clean's body with the tone's edge (teal news, red bad news) and the 2 px
  grey.ink ring, Michroma in white; Title over Description; an Action as button.glitch; the tooltip's close X as Close.
  An anchored toast is as wide as its words up to the width and has no Close.
- Sizes, from the board's TOAST_LOOK, in the module's frozen table: width 360, padding 10 12 12 14, title 16 on 20,
  text 14 on 20, title gap 4, words to Action and Close 10, ring 2, Action 84 x 28 at 12.
- Mirrors the tooltip's split (primitives/tooltip/tooltip.js is the look, behavior/tooltip-layer.js the behavior).

## Part C: the layer (new file js/ui/lib/behavior/toast-layer.js, G.Lib.ToastLayer)
- Two viewports in one Preact root on the page's toast layer (layer.toast, 60): the stack, bottom left 30 px in on
  every screen, and the anchored toasts.
- The stack, from the board's TOAST_BEHAVIOUR: collapsed, the newest in front and each older one 10 px peeking and
  10% smaller; spread on hover or focus with 10 px gaps; the slide 500 ms, a hidden toast's text fading in 250 ms.
  The CSS variables each toast reads are set as Base UI's Root sets them (index, offset, height, the frontmost
  height). No swipe (ruling 2026-12-04).
- Pause rules from Base UI: hover and focus pause the stack, a background window pauses it; leaving resumes with the
  time left. F6 moves focus to the stack; Escape on a focused toast closes it. A click on a toast stops there.
- Anchored: placed the way a tooltip is (side top, the tooltip's gap) with Tooltip Layer's placement and stage scale,
  1500 ms unless its caller passes a time (decision 2026-12-04-209-anchored-refusals-keep-caller-time; the settings
  bad key keeps its 2000 ms). An anchor redrawn or gone while it shows: hidden, timer runs on (Base UI).
- No Preact: `ready: false` and toasts do nothing, as the tooltip layer does (the failed-to-load screen already
  covers a missing vendor script).

## Part D: js/ui/lib/behavior/tooltip-layer.js
- Its return object adds its existing placement function and its stage-scale read, so the anchored toasts reuse them.
  No change to how tooltips behave.

## Part E: js/ui/ui.js
- toast() keeps its place after ask() (tools/check.js slices ui.js from `function ask(` to `function toast(`) and its
  first three arguments; a fourth, optional options argument carries an id and an anchor. It hands everything to the
  layer and returns the toast's id. Its default time becomes 5000 ms (ruled; callers that pass a time keep it).
- New beside it: closeToast(id), and holdToasts(stopped) for game.js. Both go in G.UI's return list.
- Removed: the one toast element, its timer and the `toastEl` and `toastT` variables.

## Part F: js/game.js
- readyToasts fires every "is ready to evolve!" toast at once, without the per-toast stagger or the starting delay,
  as the stacking ruling has it: toasts fired together all show, and past the limit of 3 the oldest wait hidden
  (limited). Each keeps its 3000 ms (READY_TOAST_MS).
- frame(): at the end of each frame, the run counts as stopped while the state is paused, levelup or choice. When that
  changes from the frame before, it calls G.UI.holdToasts with the new value. One spot, so none of the ~20 state
  changes in the file is touched. The co-op hold state (held) is left out: local-first, and it is only reached in a
  group.

## Part G: js/core/updater.js
- The countdown updates one toast by id each second instead of firing a new one, and the empty 1 ms toast becomes
  closeToast. Its Spanish line becomes its lang-en.js English ("A new version of the game is out: updating in N s"),
  and that lang-en.js entry is removed if nothing else uses it (decision 2026-12-01-spanish-goes-as-we-touch-it).

## Part H: js/ui/menu-team-sell.js
- The standing sell prompt is one toast by id; end() closes it with closeToast instead of the 1 ms toast. Its
  refuse() passes the refused button (Part I).

## Part I: the refusal sites (the six groups, anchored)
- js/ui/lib/behavior/menu-cursor.js: refuse() takes the refused element and passes it on. The Enter and Space path
  already holds it (atElement). Each cursor also exposes its current element, built from its existing elementOf, for
  the screens below.
- js/ui/menu-window-kit.js CursorButton: the mouse path. Its pressNow calls MenuCursor.refuse with no element today,
  so it passes its own box. This file was missing from the Blast Radius; without it a click on an unaffordable card
  would toast in the stack, not by the card, and the end-goal test (a click) would fail.
- The screens' own refusals pass the refused button where it is in hand, else the cursor's current element:
  menu-upgrades.js refuse, menu-team.js refuseUpgradeSlot, shop-balls.js settle's refusal branch,
  menu-team-evolve.js refuse, menu-team-bag.js refuse, keep-sell-ui.js refuse and flip, settings-ui.js the bad key
  (its binding row), menu-team-sell.js refuse.
- No button in hand, no anchor (ruled for veto 2026-12-03): the post-ask refusals (gacha-ui's buys, menu-team buyBox,
  shop-tms buy) stay in the stack.

## Part J: js/ui/lib/primitives/toast/toast.css, dev.html, tokens
- toast.css rewritten to the board's look and stack motion, no swipe rules; it keeps its dev.html link.
- dev.html: toast.js after tooltip.js; toast-store.js and toast-layer.js after tooltip-layer.js (the layer needs the
  tooltip layer's exports). build.js picks them up from the scripts block; main.js NEED lists G.Lib, so no change.
- js/ui/lib/tokens/tokens.js: layer.toast's usedBy text names the new viewports.

## Part K: the board (tools, free edit)
- tools/library/toast-draft.js and toast-draft.css drop the swipe control, its code and its fact line, so the board
  matches the ruling.

## Part L: changelog and docs
- js/data/changelog.js: today's entry, checked to parse.
- At the close: HUD-STYLE.md's "Toasts" section is removed (decision 2026-11-30-126-hud-style-retires-slice-by-slice);
  the three rulings' Canonical lines point at the Base UI reference and the board's Toast page instead of HUD-STYLE;
  STATE, TODO, DEVLOG and the #209 close comment.

## Plan check (coding principles)
- **Reuses:** panel.clean, button.glitch for Action, the tooltip's close X, Tooltip Layer's placement and stage scale
  (exported, not copied), the Preact, htm and Signals setup tooltip-layer.js uses, MenuCursor's elementOf, the
  layer.toast token, G.UI.toast's signature, lang-en.js's English for the updater line.
- **New:** three files (store, look, layer); closeToast and holdToasts; the options argument; a cursor's current
  element. Nothing existing holds several notices at once.
- **Not built:** swipe; Base UI's promise toasts and priority high (no caller); titles and actions on real callers
  (the look supports them, no caller uses one yet); a co-op shared toast (js/net, deferred); a Spanish sweep of the
  untouched callers; a board control for the run's hold (the smokes cover it).
- **Where it lives:** the UI library's behavior and primitives layers, the owner of shared UI pieces; game.js only
  says when the run stops.
- **Size:** the layer about tooltip-layer.js's 319 lines, the store about 150, the look under 100; ui.js shrinks
  (505 lines now). No file crosses 1000.
- **Touched-code cleanups:** the updater's Spanish line to English; the two 1 ms hacks removed.

## Decisions for Jess
None open. Recorded 2026-12-04: an anchored refusal keeps a time its caller passes, else 1500 ms
(decision 2026-12-04-209-anchored-refusals-keep-caller-time).

## Engineering rulings (for veto)
- The store is its own file so the harness can test it without Preact (Part A).
- The run's stop is read once per frame, so a toast raised in the very frame the run stops counts as already showing
  and holds.
- Leaving a hover never resumes a toast the run is holding, and releasing the run's hold never resumes a toast the
  stack is pausing for hover or focus.
- An anchored toast's anchor is the element the cursor is on when the screen has no button in hand; a click moves
  the cursor there first (CursorButton's hover), so keys and mouse give the same anchor.
- The co-op hold state is not a stop for toasts (Part F).

## Risks
- **Escape on a focused toast** may also reach the game's pause key or a menu's Escape, since menu-cursor listens on
  the document. The layer stops the event on the toast, but whether another listener sees it first is checked in the
  feel test, not by a smoke.
- **Toasts take clicks now** (ruled interactive). In a run the stack sits over the bottom left map, and over the
  roster until #218 lands.
- **Timing load:** the full suite runs near the #213 limits (273.2 s at 4 lanes). Ten new small smokes add to it.

## Tests (written first, named before approval)
**New smokes**, one small test per file (decision 2026-12-01-213-smoke-tests-four-rules), in tools/smokes/toast/:
- three-at-once.js: three toasts in one frame all show, newest in front. Needed: the old toast could not hold two.
- limit-marks-oldest.js: a fourth marks the oldest limited (kept, hidden, inert), not closed.
- hover-pauses.js: hovering the stack stops every timer; leaving resumes with the time left.
- same-id-restarts.js: the same id again updates in place and restarts its timer (one toast, not two). Covers the
  updater's countdown and the sell prompt.
- anchored-refusal-key.js: Enter on an unaffordable Team Items card places "Unable to Afford" against that card,
  gone after 1500 ms; a click on the toast stops there.
- anchored-refusal-click.js: a mouse click on the same card does the same. Needed for the menu-window-kit path, which
  the key smoke does not reach.
- bottom-left.js: the stack sits bottom left, 30 px in (replaces centred-pop-in.js).
- pause-holds.js: a toast showing when the pause menu opens keeps its time left until the run resumes.
- levelup-holds.js: the same for the level-up draft. The choice screens use the same state check and have no smoke
  of their own (listed under "What nothing covers").
- raised-while-paused-runs.js: a toast raised with the pause menu open counts down and closes while still paused.

**New smoke helper:** tools/smokes/lib/toast.js reads the shown toasts (text, tone, anchored or stacked, limited) from
the page. The readers below are copies of one read, so they share it.

**Changed smokes and helpers** (each reads `.toast` and its inline display, or its border colour, today):
lib/catch.js readToastTone, lib/inventory.js, lib/keep-sell.js (two readers), lib/shop.js, shop/tm-buy-learns.js,
shop/unaffordable-card-refuses.js, ev-screen/learn-saves.js: switch to the helper. toast/tones.js: reads the tone's
edge from the new look (panel.clean's edge, not a CSS border). toast/centred-pop-in.js: deleted. Unchanged:
lib/evolve.js and team/bench-poison-faints.js (they wrap G.UI.toast, which keeps its signature); gyms-only-harness.js
(it stubs toast() as a no-op).

**New harness:** docs/proposals/toast-store-harness.js loads only toast-store.js in Node with a fake clock. It checks:
the limit and the limited flags; upsert restarts the timer and adds no second toast; the stack's pause keeps the time
left; the run's hold keeps the time left; a toast added during the hold runs; releasing the hold leaves a
hover-paused toast paused; a 0 timeout stays; an anchored toast whose anchor was gone at add goes to the stack; an
anchored toast takes 1500 ms with no time passed and keeps a time its caller passes.
Needed: the smokes cannot cheaply fake time, and no harness covers the toast today. tools/check.js picks it up by name
(every `*harness*.js` under docs/), so check.js does not change.

**New mutation runner:** docs/proposals/toast-store-mutate.js breaks each rule above (limit off by one, upsert adds a
second toast, pause loses the time left, the hold also stops toasts added during it, releasing the hold resumes a
hover-paused toast, 0 closes at once, a gone anchor hides the refusal, an anchored toast ignores its caller's time) and every break must make the harness fail.
Its name does not match `harness`, so check.js does not run it as one, as with ui-readers-mutate.js.

**No change:** tools/check.js, intent scenarios (no move touched), debug sets (the feel test is in the menus and a
run).

**What nothing covers:** the choice screens' hold (same state check as the level-up draft), Escape and F6 against
other key listeners, and the look itself (Jess's feel test; looks are compared on the home machine only, decision
2026-12-02-213-looks-on-the-home-machine-only).

## How Jess feel-tests it (dev.html, hard reload, no fresh save needed)
- Buy three things fast in the Shop: three toasts stack bottom left, none lost.
- Press Enter, then click, on an unaffordable card: "Unable to Afford" by the card for 1.5 s.
- Catch something with a Pokemon ready to evolve: the notices stack together.
- In a run, pause with a toast showing, wait, resume: it continues where it was. Same with a level-up.
- Focus a toast with F6, press Escape: only the toast closes.
