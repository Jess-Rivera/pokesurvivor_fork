# #209 Toasts: Build Plan

Date: 2026-12-04, work (Quick). Revision 3: revision 2 answered plan-checker's first check ("209 - Toasts Build Plan
Check.md", not ready: 1 blocker, 10 should-fix, 8 nits; every finding is listed at the end), and revision 3 takes
Jess's two answers on it (the toast box is English-only, no F6). For Jess's approval. No code.
Rulings: 2026-12-03-209-toasts-replicate-base-ui, 2026-12-04-209-toasts-bottom-left-everywhere,
2026-12-04-209-no-swipe-pause-holds-toasts, 2026-12-04-209-anchored-refusals-keep-caller-time,
2026-12-04-209-toast-box-english-only-no-f6. Behavior reference:
"209 - Base UI Toast Reference.md" and the board's Toast page (Live tab). Look: the board's Toast page, approved
2026-12-03. Scope check: "209 - Blast Radius.md".

## Shape
```mermaid
flowchart LR
  callers["~79 callers<br/>G.UI.toast(text, ms, tone, options)"] -->|"text, time or none, tone, id, anchor, title, action"| ui["ui.js toast() and closeToast()<br/>(thin hand-off)"]
  refusals["refusal sites<br/>(MenuCursor.refuse, CursorButton, the screens' refuse)"] -->|"the refused element"| ui
  game["game.js frame()"] -->|"run stopped or running"| ui
  ui -->|"add, close, hold"| layer["G.Lib.ToastLayer (new)<br/>the two viewports, pause rules, keys"]
  layer -->|"rules and timers"| store["G.Lib.ToastStore (new)<br/>pure: limit, upsert, timers, holds"]
  layer -->|"draws each toast"| look["G.Lib.Toast (new)<br/>Title, Description, Action, Close"]
  layer -->|"placement, stage scale, anchor hidden"| tip["G.Lib.TooltipLayer<br/>(exports three of its functions)"]
```

## Part A: the store (new file js/ui/lib/behavior/toast-store.js, G.Lib.ToastStore)
- What: the rules with no screen in them, after Base UI's store.ts. Add a toast (text, title, action, tone, time or
  none, id, whether it is anchored and whether its anchor was there). An id that is already open updates in place and
  restarts its timer (upsert). Close by id. A 0 time stays until closed.
- Default time: the store picks it when the caller passed none, 5000 ms for a stacked toast and 1500 ms for an
  anchored one; a time the caller passed always wins (decision 2026-12-04-209-anchored-refusals-keep-caller-time).
- Two managers, as Base UI has: stacked toasts and anchored toasts are kept apart. The limit (3) and the limited
  flags apply to the stack only; past it the oldest stacked toasts are kept but hidden and come back as newer ones
  close (Base UI's applyLimited, and the board runs it only in the stack's layout). An anchored toast whose anchor was
  gone at add moves to the stack and counts there.
- Timers: each toast keeps the time it has left. Two separate reasons stop a timer, and it runs only while neither
  applies: the stack's pause (hover, focus, a background window) and the run's hold. The hold marks the toasts open
  at that moment; a toast added during the hold is not marked and runs (ruling 2026-12-04). Releasing the hold resumes
  only the marked ones, and only if the stack is not paused for its own reason. Limited toasts keep their timers
  running, as on the board (Base UI).
- The clock and the timer scheduler are passed in, so the harness drives fake time in Node.
- Why its own file: harnesses load one file in Node with no Preact (docs/proposals/ui-readers-harness.js), and
  tooltip-layer.js returns `ready: false` without Preact, so rules inside the layer could not be tested offline.

## Part B: the look (new file js/ui/lib/primitives/toast/toast.js, G.Lib.Toast)
- The board's look, approved: panel.clean's body with the tone's edge (teal news, red bad news) and the 2 px
  grey.ink ring, Michroma in white; Title over Description; Action as button.glitch; Close as an X. An anchored toast
  is as wide as its words up to the width and has no Close.
- The close X is new game code: a port of the board's icon (tools/library/tooltip-draft.js). The game's tooltip has
  no close icon yet (js/ui/lib/primitives/tooltip/tooltip.js says #158). It lives in G.Lib.Toast and is exposed there,
  so #158's pinned tooltips reuse it rather than drawing a second one (a note goes on #158 at the close).
- Sizes, from the board's TOAST_LOOK, in the module's frozen table: width 360, padding 10 12 12 14, title 16 on 20,
  text 14 on 20, title gap 4, words to Action and Close 10, ring 2, Action 84 x 28 at 12.
- Mirrors the tooltip's split (tooltip.js is the look, tooltip-layer.js the behavior).

## Part C: the layer (new file js/ui/lib/behavior/toast-layer.js, G.Lib.ToastLayer)
- One Preact root on the page's toast layer (layer.toast, 60) with two viewports: the stack, bottom left 30 px in on
  every screen, and the anchored toasts. The root and viewports take no pointer events; only the toasts do (the old
  toast was click-through, and layer 60 sits over every screen).
- The root takes translate="no" (English-only), as the tooltip layer's does, so the i18n observer leaves it alone
  (decision 2026-12-04-209-toast-box-english-only-no-f6). The local callers that still pass Spanish become English in
  this slice (Part G); the ones on deferred screens show their Spanish until their phase (Known, below).
- The stack, from the board's TOAST_BEHAVIOUR: collapsed, the newest in front and each older one 10 px peeking and
  10% smaller; spread on hover or focus with 10 px gaps; the slide 500 ms, a hidden toast's text fading in 250 ms.
  The CSS variables each toast reads are set as Base UI's Root sets them. No swipe (ruling 2026-12-04).
- Pause rules from Base UI: hover and focus pause the stack, a background window pauses it; leaving resumes with the
  time left. A click on a toast stops there.
- Keys: no toast key (Base UI's F6 is not built; ruling 2026-12-04). A toast takes focus by Tab or the mouse, and
  Escape on a focused toast closes it. Escape listens on window in the capture phase, registered at load, and stops
  the event (stopImmediatePropagation) only when it acts, which is the tooltip layer's own Escape pattern
  (tooltip-layer.js). It runs before the menu cursors and input.js (bubble listeners), so Escape on a toast never also
  opens the pause menu or backs out of a menu.
- Anchored: placed the way a tooltip is (side top, the tooltip's 8 px gap) with Tooltip Layer's placement, stage scale
  and anchor-hidden test (Part D). An anchor redrawn or gone while it shows: hidden, timer runs on (Base UI).
- No Preact: the layer returns `ready: false` and toasts do nothing, as the tooltip layer does. Nothing else catches
  this (main.js NEED checks G.Lib, which exists without Preact); it is the same accepted behavior the tooltips have.

## Part D: js/ui/lib/behavior/tooltip-layer.js
- Its return object adds three functions it already has: its placement, its stage-scale read and its anchor-hidden
  test. No change to how tooltips behave.

## Part E: js/ui/ui.js
- toast() keeps its place after ask() (tools/check.js slices ui.js from `function ask(` to `function toast(`) and its
  first three arguments. Its time no longer has a default in ui.js: an unset time is passed through as unset and the
  store picks it (Part A). A fourth, optional options argument carries id, anchor, title and action (label and what it
  does). It returns the toast's id.
- New beside it: closeToast(id), and holdToasts(stopped) for game.js. Both go in G.UI's return list.
- Removed: the one toast element, its timer and the `toastEl` and `toastT` variables.

## Part F: js/game.js
- readyToasts fires every "is ready to evolve!" toast in the same frame, without the stagger or the starting delay,
  each still 3000 ms (READY_TOAST_MS). The catch notice is fired after them in that frame, so it is the newest and in
  front; with three or more ready notices the oldest ready ones are the ones limited (Base UI: the newest show).
  Touched-code cleanups that follow: catchNotice no longer returns a time, readyToasts loses its delay parameter, and
  its two callers (after the keep-or-sell list and after the short notice) change to match.
- frame(): at the end of each frame, the run counts as stopped while the state is paused, levelup or choice. When that
  changes from the frame before, it calls G.UI.holdToasts with the new value. loop() calls frame() in every state, so
  the hold is also released on the menu. One spot; none of the ~25 state assignments is touched. The co-op hold state
  (held) is left out: local-first, reached only in a group.

## Part G: the Spanish toast lines (js/core/updater.js, js/game.js, js/ui/goals-ui.js, js/data/lang-en.js)
- updater.js: the countdown updates one toast by id each second instead of firing a new one, and the empty 1 ms toast
  becomes closeToast. Its Spanish line becomes its lang-en.js English.
- game.js: the crash notice in loop() becomes its lang-en.js English ("The game crashed: your run has been saved up
  to this point").
- goals-ui.js: the reward toast becomes its lang-en.js English ("Reward claimed!").
- lang-en.js: the three entries are removed; nothing else uses them (each is found only at its one caller).
- Why: the toast box no longer translates (Part C), so these local lines would show Spanish (decision
  2026-12-01-spanish-goes-as-we-touch-it: what the player sees stays the same).

## Part H: js/ui/menu-team-sell.js
- The standing sell prompt is one toast by id; end() closes it with closeToast instead of the 1 ms toast.

## Part I: the refusal sites (the six groups)
Each site gets its anchor, or stays in the stack with the reason. A refusal's id comes from its anchor, so a second
refusal on the same button while the first shows updates that one toast and restarts its time, instead of stacking
two in one spot.

| Site | Anchor | Why |
|---|---|---|
| menu-cursor.js refuse, Enter or Space on a data-refusal button | the element the cursor is on (atElement) | already in hand |
| menu-window-kit.js CursorButton, a click on a refused button | its own box | the mouse path; missing from the Blast Radius |
| menu-upgrades.js refuse (a buy of a card's next level) | that card's button | the press came from it |
| menu-team.js refuseUpgradeSlot, a click on a slot's Upgrade | that Upgrade button | the press came from it |
| menu-team.js refuseUpgradeSlot, a number key in the Upgrade popup | stack | the cursor sits on an unrelated card |
| shop-balls.js settle, a refused buy | the card's button | in hand when the press settles |
| menu-team-evolve.js pressWithItem refuse (an item dropped on a copy) | the copy dropped on | the drop's target |
| menu-team-evolve.js "cannot evolve right now" (after the ask) | stack | post-ask: the ask closed and the screen redrew |
| menu-team-bag.js refuse from take (a row) | that row | the press came from it |
| menu-team-bag.js refuse from give, giveCandy, giveFatigueItem (a drop on a copy) | the copy dropped on | the drop's target |
| menu-team-bag.js refuse from levelUp | the Level Up button | the press came from it |
| menu-team-sell.js refuse, a sell refusal before the ask | the Sell button | the press came from it |
| menu-team-sell.js "Nothing was sold." (both, after the ask) | stack | post-ask |
| keep-sell-ui.js refuse before the ask, and flip's NO_ROOM | the row or the Sell button pressed | the press came from it |
| keep-sell-ui.js "Nothing was sold." (after the ask) | stack | post-ask |
| keep-sell-ui.js confirm's NO_ROOM (Confirm or Esc) | the Confirm button | on screen in both cases |
| settings-ui.js the bad key | the rebuilt binding row | see below |

- Settings: the refusal fires today before render(true), which rebuilds the tab with innerHTML, so its row would be
  gone in the same tick and the toast hidden. The toast is raised after render(true) and anchored to the new row,
  found again by its data-rebind action. It keeps its 2000 ms (the caller's time wins).
- The menu cursor's current element is reached with its existing elementOf and cursorOn; nothing new is added to
  MenuCursor beyond refuse() taking the element.
- No button in hand, no anchor (ruled for veto 2026-12-03): the post-ask Shop buys (gacha-ui, menu-team buyBox,
  shop-tms buy) stay in the stack, as do the post-ask sites in the table.

## Part J: js/ui/lib/primitives/toast/toast.css, dev.html, tokens
- toast.css rewritten to the board's look and stack motion, no swipe rules; it keeps its dev.html link.
- dev.html: toast.js after tooltip.js; toast-store.js and toast-layer.js after tooltip-layer.js. build.js picks them
  up from the scripts block; main.js NEED lists G.Lib, so no change there.
- js/ui/lib/tokens/tokens.js: layer.toast's usedBy text names the new viewports.

## Part K: the board (tools, free edit)
- tools/library/toast-draft.js and toast-draft.css drop the swipe control, its code and its fact line.
- tools/library/fonts.js: its Toasts row ("style.css .toast" at 20) becomes the new sizes (16 and 14).
- tools/library_doc_colours.js rerun after HUD-STYLE's Toasts section goes (it generates tools/library/doc-colours.js).

## Part L: changelog and docs
- js/data/changelog.js: today's entry, checked to parse.
- At the close (decision 2026-11-30-126-hud-style-retires-slice-by-slice, with its dependents): HUD-STYLE.md's
  "Toasts" section removed; the four rulings' Canonical lines and 2026-11-13-104c-learn-toast-and-shared-toast-look's
  point at the Base UI reference and the board's Toast page; the reference brought up to the four rulings (pause
  holds, no swipe, anchored time, the callers that change, and the stack-only limit); a comment on #158 about the
  close X; STATE, TODO, DEVLOG and the #209 close comment.
- Touched-code cleanup: catch-ui.js's RESULT_TOAST_MS comment "(G.UI.toast's own default)" becomes false at 5000;
  the one comment line is corrected.

## Plan check (coding principles)
- **Reuses:** panel.clean, button.glitch for Action, Tooltip Layer's placement, stage scale and anchor-hidden test
  (exported, not copied), the Preact, htm and Signals setup tooltip-layer.js uses, its capture-phase key pattern,
  MenuCursor's elementOf and cursorOn, the layer.toast token, G.UI.toast's signature, lang-en.js's English for the
  updater line.
- **New:** three files (store, look, layer); the close X (a port of the board's); closeToast and holdToasts; the
  options argument; an element argument on MenuCursor.refuse. Nothing existing holds several notices at once.
- **Not built:** swipe; F6 (ruled); Base UI's promise toasts and priority high (no caller); a co-op shared toast
  (js/net, deferred); the Spanish toasts on deferred screens (below); a board control for the run's hold.
- **Where it lives:** the UI library's behavior and primitives layers, the owner of shared UI pieces; game.js only
  says when the run stops; each screen only says what was refused.
- **Size:** the layer about tooltip-layer.js's 319 lines, the store about 150, the look under 120; ui.js shrinks
  (505 lines now). No file crosses 1000.
- **Touched-code cleanups:** the updater's, the crash notice's and the reward toast's Spanish lines to English, with
  their lang-en.js entries; the two 1 ms hacks removed; catchNotice's return, readyToasts' delay and its two callers;
  catch-ui.js's stale comment. None of the touched files has a Spanish comment.

## Decisions for Jess
None open. Recorded 2026-12-04 (decision 2026-12-04-209-toast-box-english-only-no-f6): the toast box is English-only
and the local Spanish callers become English; no toast key (F6 stays bindable).

## Known and accepted
- Toasts raised on deferred or retiring screens show their Spanish until their phase: the co-op host's end notice
  (game.js), the account deletion notice (ui.js), login and ranking (js/ui/login.js, js/ui/ranking-ui.js), and the touch
  layout's notice (js/ui/layout-ui.js, removed by #212). None is reachable in a local single-player run.
- In a run, toasts cover the lower roster rows until #218.

## Engineering rulings (for veto)
- The store is its own file so the harness can test it without Preact (Part A).
- The limit counts stacked toasts only; anchored toasts are a separate manager (Base UI).
- An unset time stays unset to the store, so anchored and stacked defaults both work through G.UI.toast (Part E).
- A refusal's id comes from its anchor: a repeat on the same button restarts that toast (Part I).
- Title and Action are reachable through the options (the ruling names Close and Action); no caller uses them yet.
- The catch notice fires last in readyToasts' frame, so it is the newest and shows (Part F).
- The run's stop is read once per frame; leaving a hover never resumes a held toast, and releasing the hold never
  resumes a hover-paused one.
- The co-op hold state is not a stop for toasts (Part F).

## Risks
- **Toasts take clicks now** (ruled interactive). In a run the stack sits over the bottom left map, and over the
  roster until #218 lands.
- **A screen that re-keys its cards on redraw** would hide an anchored toast the way settings would have. Only
  settings was found to rebuild with innerHTML; the Preact screens are checked by the anchored smokes below.
- **Timing load:** the full suite runs near the #213 limits (273.2 s at 4 lanes). Fourteen new small smokes add to it.

## Tests (written first, named before approval)
**New smokes**, one small test per file (decision 2026-12-01-213-smoke-tests-four-rules), in tools/smokes/toast/:
- three-at-once.js: three toasts in one frame all show, newest in front.
- limit-marks-oldest.js: a fourth stacked toast marks the oldest limited (kept, hidden, inert), not closed.
- anchored-not-limited.js: three stacked toasts and one anchored refusal all show; none is limited.
- hover-pauses.js: hovering the stack stops every timer; leaving resumes with the time left.
- same-id-restarts.js: the same id again updates in place and restarts its timer (one toast, not two). It tests the
  mechanism the updater's countdown and the sell prompt use, not those callers.
- default-times.js: through G.UI.toast with no time, a stacked toast lasts 5000 ms and an anchored one 1500 ms; with a
  time passed, both keep it.
- anchored-refusal-key.js: Enter on an unaffordable Team Items card places "Unable to Afford" against that card,
  gone after 1500 ms; a click on the toast stops there.
- anchored-refusal-click.js: a mouse click on the same card does the same (the CursorButton path).
- repeat-refusal-one-toast.js: Enter, Space and a click on one refused card leave one anchored toast, restarted.
- bottom-left.js: the stack sits bottom left, 30 px in (replaces centred-pop-in.js).
- pause-holds.js: a toast showing when the pause menu opens keeps its time left until the run resumes.
- levelup-holds.js: the same for the level-up draft.
- raised-while-paused-runs.js: a toast raised with the pause menu open counts down and closes while still paused.
- escape-closes-only-toast.js: a toast focused by Tab, then Escape, closes it and does not open the pause menu.
- sell-prompt-closes.js: starting a sell shows its prompt; ending it closes the prompt.
(Fifteen files; bottom-left.js replaces centred-pop-in.js, so the suite gains fourteen.)

**New smoke helper:** tools/smokes/lib/toast.js. Its contract: the list of shown toasts, newest first, each with its
text, tone, whether it is anchored and whether it is limited; plus the newest text. Smokes that "cleared" the toast
by blanking `.toast` count the shown toasts before the action and read the new one instead (a Preact-owned node must
not be written to).

**Changed smokes and helpers** (each reads `.toast` today): lib/catch.js readToastTone, lib/inventory.js,
lib/keep-sell.js (two readers, now the newest text), lib/shop.js (its clear step), shop/tm-buy-learns.js,
shop/unaffordable-card-refuses.js (its clear step), ev-screen/learn-saves.js: switch to the helper.
toast/tones.js: reads the tone's edge from the new look. toast/centred-pop-in.js: deleted. Rechecked because they
compare the keep-sell reader's text: keep-sell/unanswered-sold-on-load.js, keep-sell/escape-confirms.js. Unchanged:
lib/evolve.js and team/bench-poison-faints.js (they pass every argument through); gyms-only-harness.js (stubs
toast()).

**New harness:** docs/proposals/toast-store-harness.js loads only toast-store.js in Node with a fake clock. It checks
the stack's limit and limited flags; anchored toasts outside the limit; upsert restarts and adds no second toast; the
default times (5000 stacked, 1500 anchored, a passed time wins); the stack's pause keeps the time left; the run's
hold keeps the time left; a toast added during the hold runs; releasing the hold leaves a hover-paused toast paused;
a 0 time stays; an anchored toast whose anchor was gone at add goes to the stack. tools/check.js picks it up by name.

**New mutation runner:** docs/proposals/toast-store-mutate.js breaks each rule above (limit off by one, anchored
toasts counted in the limit, upsert adds a second toast, a passed time ignored, an anchored toast given 5000, pause
loses the time left, the hold stops toasts added during it, releasing the hold resumes a hover-paused toast, 0 closes
at once, a gone anchor hides the refusal); every break must make the harness fail. Its name does not match
`harness`, so check.js does not run it as one, as with ui-readers-mutate.js.

**No change:** tools/check.js, intent scenarios (no move touched), debug sets.

**What nothing covers:** the choice screens' hold (the same state check as the level-up draft); the updater's
countdown (it runs only over http on its own host); the two Spanish lines turned English (plain literals now, the crash
notice reached only by a crash); the anchored placement of the upgrade, bag, evolve item drop,
sell, keep-sell and settings refusals (one shared path, checked through Team Items); the look itself (Jess's feel
test; looks are compared on the home machine only).

## How Jess feel-tests it (dev.html, hard reload, no fresh save needed)
- Buy three things fast in the Shop: three toasts stack bottom left, none lost.
- Press Enter, then click, on an unaffordable card: "Unable to Afford" by the card for 1.5 s, one toast.
- In Settings, bind a reserved key: "That key cannot be used" by its row for 2 s.
- Drop an item on a copy that cannot use it: the refusal sits by that copy.
- Catch something with a Pokemon ready to evolve: the catch notice in front, the ready notices behind it.
- In a run, pause with a toast showing, wait, resume: it continues where it was. Same with a level-up.
- Tab to a toast, press Escape: only the toast closes.

## Plan-checker findings, answered
| # | Answer |
|---|---|
| 1 blocker | Part I: settings raises after render(true), anchored to the rebuilt row |
| 2 | Part E and A: the time passes through unset; the store picks 5000 or 1500; default-times.js |
| 3 | Part A: the limit is the stack's only; anchored-not-limited.js, a harness case and a mutation |
| 4 | Jess chose the other way: the root is English-only (Part C), the local Spanish callers become English (Part G), deferred screens listed under Known |
| 5 | Part I's table, one row per site |
| 6 | Part I: an id from the anchor; repeat-refusal-one-toast.js; the helper's contract; no blanking |
| 7 | Part F: the catch notice fires last; the cleanups named |
| 8 | Part B: the close X is new, lives in G.Lib.Toast, #158 reuses it |
| 9 | Part E: title and action in the options, as the ruling names them |
| 10 | Part K and L: the colour-doc rerun, fonts.js, 104c's Canonical, four rulings, the reference |
| 11 | Tests: the coverage claim reworded, sell-prompt-closes.js, "What nothing covers" lists the rest |
| 12 | Part C: capture phase and stopImmediatePropagation; escape-closes-only-toast.js |
| 13 | Jess: no toast key, F6 not built (Part C) |
| 14 | Part I: elementOf and cursorOn, no new accessor |
| 15 | Part D: anchor-hidden exported too |
| 16 | Header: four rulings |
| 17 | Part C: the claim dropped; the accepted behavior named |
| 18 | Part C: the root takes no pointer events; catch-ui's comment corrected |
