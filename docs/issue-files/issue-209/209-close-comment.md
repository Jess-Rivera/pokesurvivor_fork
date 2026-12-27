## #209 done

Checked against the done-when:

- **Toasts fired together all show, up to 3, and none replaces another.** Smokes: toast/three-at-once, limit-marks-oldest, anchored-not-limited.
- **The stack sits bottom left, 30 px in, on every screen.** Smoke: toast/bottom-left.
- **Any stop of the run holds the toasts showing, and resuming continues them with the time left. A toast raised during the stop runs.** Smokes: toast/pause-holds, levelup-holds, raised-while-paused-runs, plus the store harness.
- **No swipe and no toast key. Focus comes only from a click, and Escape closes only the toast.** Smokes: toast/escape-closes-only-toast, focus-pauses, hover-pauses, close-button.
- **The toast box is English-only.** The updater countdown, the crash notice and "Reward claimed!" are now English, and their lang-en.js entries are removed.
- **Refusals sit by their button for 1500 ms, or for the time the caller passes.** Smokes: toast/anchored-refusal-key, anchored-refusal-click, repeat-refusal-one-toast, default-times. The other refusal sites were feel-tested.
- **Callers changed only where planned:**
  - the two 1 ms hacks now call closeToast by id (smoke: toast/sell-prompt-closes)
  - readyToasts fires every notice in one frame, with the catch and keep-or-sell notices last
  - the refusal sites
  - the three Spanish lines
- **The board's Toast page was approved 2026-12-03.** Swipe and F6 are now removed from it.
- **Checks:**
  - check.js all passed
  - toast-store harness 26/26, toast-store-mutate 12/12 caught
  - toast smokes 19/19
  - the full suite on the work laptop was 326/328. The two misses (hud/player/level-rattle and pause-detail/move-class-icons) are outside #209 and pass alone. Decision 2026-12-04-209-smoke-timing-on-the-home-machine covers this.
- **Changelog:** 2026-12-04, "Toasts".

Built: G.Lib.ToastStore (rules, js/ui/lib/behavior/toast-store.js), G.Lib.ToastLayer (the two viewports, toast-layer.js) and G.Lib.Toast (the look, js/ui/lib/primitives/toast/toast.js). G.UI.toast hands on to the layer and gains closeToast and holdToasts. game.js reads once per frame whether the run is stopped. G.Lib.MenuCursor.refuse(text, anchor, time, tone) places refusals.

Ruled during the build: 2026-12-04-209-anchored-run-on-close-then-remove (anchored toasts keep running under the stack's pause; a closed toast ends, then is removed) and 2026-12-04-209-smoke-timing-on-the-home-machine.

Where the build differs from plan revision 4 (also listed in the plan header):
- Each toast in the store gets a key.
- A press outside the toasts takes focus off a toast.
- An action closes its toast.
- refuse takes a tone.
- refusalId is exported.
- The bag flow and MenuUpgrades.buy take the anchor.
- shop-balls finds the button pressed inside its own pane.
- Settings raises its refusal with the anchor and plays no error sound, as before.

Left in the stack, since they are not in the plan's table: the Team menu's Pokemon drop refusal, the Inventory's refusal, and the Shop buys after a dialog. Known and accepted: in a run, toasts cover the lower roster rows until #218; toasts on deferred screens keep their Spanish until their phase.

Test changes:
- centred-pop-in.js deleted (bottom-left.js replaces it).
- Seven readers now read the newest shown toast.
- ball-sell.js split into four tests, and ball-arrows-reach-all.js into two.

The close X is G.Lib.Toast.CloseIcon, noted on #158 for reuse.
