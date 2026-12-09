# #209 toasts: blast radius and scope (coding-principles plan check)

Date: 2026-12-03, work (Quick). Board approved by Jess (tools/library, Primitives > Toast). This is the scope check that
comes before the build plan: what the rebuild touches, what it reuses, what it leaves alone, and what the tests must
change. No code. Rulings marked "for veto" are engineering calls; the two marked "Jess" need an answer.

## Shape
```mermaid
flowchart LR
  callers["~87 callers<br/>G.UI.toast(msg, ms, tone)"] --> ui["ui.js toast()<br/>(thin: hands off, returns the id)"]
  refusals["refusal sites that hold their button<br/>(menu-cursor and friends)"] -->|"anchor"| ui
  ui --> layer["G.Lib.ToastLayer<br/>js/ui/lib/behavior/toast-layer.js (new)"]
  layer --> look["G.Lib.Toast<br/>js/ui/lib/primitives/toast/toast.js (new)"]
  layer -->|"anchored: placement and screen scale"| tip["G.Lib.TooltipLayer<br/>(exports its placement)"]
  look --> css["toast.css (rewritten to the board's look)"]
```

## Files the build touches
| File | What changes | Why |
|---|---|---|
| js/ui/lib/behavior/toast-layer.js (new) | The manager and the two viewports (stack, anchored): add, upsert by id, close, limit, timers that pause on hover, focus and a background window, a hold while the run is stopped, F6, Escape on a focused toast, the CSS variables the stack reads | Base UI's behavior; behavior layer, beside tooltip-layer.js (decision 2026-11-30-126-ui-behaviour-layer) |
| js/ui/lib/primitives/toast/toast.js (new) | The look: Title, Description, Action, Close on panel.clean with the tone's edge | The tooltip's look and layer split (tooltip.js and tooltip-layer.js) |
| js/ui/lib/primitives/toast/toast.css | Rewritten to the board's look and stack motion; stays in its dev.html link | The approved board look |
| js/ui/ui.js | toast() becomes a thin hand-off that keeps its signature, adds an optional anchor, and returns the toast's id; a closeToast(id) beside it; the old one element and its timer go | Every caller keeps working; check.js slices ui.js from function ask( to function toast(, so toast() stays after ask() |
| js/ui/lib/behavior/tooltip-layer.js | Exports its placement and its screen-scale read (both exist, private today) | Anchored toasts place the way tooltips do, at a fitted menu stage's scale; no copy of the placement code |
| dev.html | Two script lines after tooltip-layer.js | New files; build.js picks them up from the scripts block |
| js/game.js | readyToasts drops its stagger and fires its toasts together; a stop of the run (pause menu, level-up draft, choice screens) holds the toasts showing | The stack shows them all; decision 2026-12-04-209-no-swipe-pause-holds-toasts |
| js/core/updater.js | The countdown upserts one toast by id instead of re-firing, the toast('', 1) hack becomes closeToast; its Spanish line becomes its lang-en.js English | 1 ms hack; touched Spanish goes (decision 2026-12-01-spanish-goes-as-we-touch-it) |
| js/ui/menu-team-sell.js | The standing prompt is one toast by id, closed with closeToast instead of toast(PROMPT, 1); its refuse() passes the anchor | 1 ms hack; anchored refusal |
| Refusal sites (anchor passed where the button is in hand) | menu-cursor.js refuse (Enter or Space on a data-refusal button: the element is atElement), menu-upgrades.js refuse, menu-team.js refuseUpgradeSlot, shop-balls.js settle, menu-team-evolve.js refuse, menu-team-bag.js refuse, keep-sell-ui.js refuse and flip, settings-ui.js the bad key | The six groups Jess picked |
| js/ui/lib/tokens/tokens.js | layer.toast's usedBy text | Accuracy |
| js/data/changelog.js | Today's entry (free edit) | Changelog rule |
| tools/library/toast-draft.js, toast-draft.css | The Live tab drops its swipe control and code | The board keeps matching the rulings (tools, free edit) |
| Docs at the close | HUD-STYLE.md "Toasts" (canonical), the decision, STATE, TODO, DEVLOG, the #209 close comment | Slice close |

Not touched: js/main.js NEED (it lists G.Lib, not its pieces; the new files register under G.Lib), tools/build.js,
tools/check.js, js/data/lang-en.js, the other ~70 callers, and everything in js/net (deferred).

## Plan check
- **Reuses:** panel.clean, button.glitch for Action, the tooltip's close X and arrow-free placement, the tooltip layer's
  placement and screen-scale read, the Preact, htm and Signals setup tooltip-layer.js uses, the layer.toast token,
  G.UI.toast's signature.
- **New:** two files (toast.js look, toast-layer.js behavior), closeToast(id), an optional anchor on toast(). Nothing
  existing manages several notices at once; the old toast is one element by design.
- **Not built:** swipe to dismiss (decision 2026-12-04-209-no-swipe-pause-holds-toasts), promise toasts (Base UI's promise(): no caller), priority high and alertdialog (no urgent toast yet),
  titles and actions on real callers (the board shows them; no caller uses one yet), a shared toast for co-op (js/net,
  deferred). A Spanish sweep of untouched callers is not this slice.
- **Where it lives:** the UI library's behavior and primitives layers, the owner of every shared UI piece; callers only
  ever call G.UI.toast.
- **Size:** two new files (layer about the size of tooltip-layer.js, 320 lines; look under 100); ui.js shrinks; no file
  crosses 1000 lines.
- **Touched-code cleanups:** the updater's Spanish countdown line to English; the two 1 ms hacks removed.

## Findings that change the agreed done-when
1. **Anchored refusals change their callers.** The done-when says callers stay unchanged except the 1 ms hacks and
   readyToasts, but an anchored toast needs its button, so the refusal sites above pass it (about 10 call sites in 9
   files). Proposed wording: "callers unchanged except the two 1 ms hacks, readyToasts and the refusal sites, which pass
   their button".
2. **The smoke tests read the old single toast element** (see Tests). They move to one shared reader in the same slice.

## Engineering rulings (for veto)
- **No button in hand, no anchor.** The post-ask refusals (gacha-ui's four buys, menu-team buyBox, shop-tms buy) fire
  after the Buy dialog closes and the Shop redraws, so their button may be gone; they stay in the stack. They only fire
  when coins changed after the card was checked, because an unaffordable card is refused before the ask
  (data-refusal, decision 2026-11-17-unaffordable-buttons-take-the-cursor).
- **An anchor gone before the toast shows** puts the toast in the stack, so a refusal is never silently hidden. An
  anchor that goes while it shows follows Base UI (hidden, timer runs on), as ruled.
- **toast() returns the id** and closeToast(id) is the only new call; upsert is passing the same id again.
- **The anchored kind reuses the tooltip layer's placement** by exporting it, rather than a new shared file (one
  function, two users, no copy).
- **A layer that failed to load** (Preact missing) makes toast() do nothing, as the tooltip layer does; main.js's
  failed-to-load screen already covers a missing vendor script.

## Decisions for Jess
1. **Bottom left in a run covers the team roster.** The run HUD's roster, held items and berry bag are placed from the
   screen's bottom left (css/hud-overlay.css .hud-roster), and in-run toasts (bench faint, berry guard, Exp Candy) would
   sit over them for 5 s each, three at a time. Bottom left suits the menus. Where should the stack sit during a run?
   Answered 2026-12-04: bottom left on every screen (decision 2026-12-04-209-toasts-bottom-left-everywhere); the run
   HUD moves out of the bottom left (decision 2026-12-04-126-run-hud-corners-layout).
2. **The done-when wording** in Finding 1.
   Answered 2026-12-04: agreed as proposed; #209's body carries it.

## Tests (named before approval)
**New smokes**, one small test per file (decision 2026-12-01-213-smoke-tests-four-rules), written first as the
end-goal test:
- tools/smokes/toast/three-at-once.js: three toasts in one frame all show, newest in front. Needed: the old toast
  could not hold two.
- tools/smokes/toast/limit-marks-oldest.js: a fourth marks the oldest limited (kept, hidden, inert), not closed.
- tools/smokes/toast/hover-pauses.js: hovering the stack stops every timer and leaving resumes with the time left.
- tools/smokes/toast/same-id-restarts.js: the same id again updates in place and restarts its timer (one toast, not
  two). Covers the updater's countdown and the sell prompt.
- tools/smokes/toast/anchored-refusal.js: Enter on an unaffordable Team Items card places "Unable to Afford" against
  that card, gone after its 1500 ms; a click stops on the toast and does not reach the card.
- tools/smokes/toast/bottom-left.js: the stack sits at the agreed corner (replaces centred-pop-in.js).
- tools/smokes/toast/pause-holds.js, levelup-holds.js, raised-while-paused-runs.js: see the build plan's Tests
  (decision 2026-12-04-209-no-swipe-pause-holds-toasts).

**Changed smokes and helpers** (each reads `.toast` and its inline display, or its border colour, today):
- tools/smokes/lib/toast.js (new helper): reads the shown toasts (text, tone, anchored or stacked) from the page. The
  readers below are five copies of the same read, so they share this one.
- tools/smokes/lib/catch.js readToastTone, lib/inventory.js, lib/keep-sell.js (two readers), lib/shop.js,
  shop/tm-buy-learns.js, shop/unaffordable-card-refuses.js, ev-screen/learn-saves.js: switch to the helper.
- tools/smokes/toast/tones.js: reads the tone's edge from the new look (panel.clean's edge, not a CSS border).
- tools/smokes/toast/centred-pop-in.js: deleted; the toast is no longer centred (replaced by bottom-left.js).
- Unchanged: lib/evolve.js and team/bench-poison-faints.js record toasts by wrapping G.UI.toast, which keeps its
  signature; gyms-only-harness.js stubs toast() as a no-op.

**Harness and mutation runner** (for veto: the smokes cannot cheaply fake time):
- docs/proposals/toast-layer-harness.js: the manager's rules with a fake clock: limit and limited flags, upsert
  restarts, pause keeps the time left (hover and the run's pause), a 0 timeout stays, an anchor gone at add goes to the stack.
- docs/proposals/toast-layer-mutate.js: breaks each of those (limit off by one, upsert adds a second toast, pause loses
  the time left, 0 closes at once, a gone anchor hides the refusal) to prove the harness catches them.

**No change:** tools/check.js, intent scenarios (no move touched), debug sets (feel test is in the menus and a run).
