# #209: Base UI's toast as reference (slice opening research)

Canonical for the toast's behavior since #209 closed (2026-12-04); the look is the board's Toast page. The sections
below "Rules in force" are the 2026-12-03 research and are history where they differ.

## Rules in force (Jess, 2026-12-03 and 2026-12-04)
| Rule | Ruling |
|---|---|
| Behavior | Base UI's toast, rebuilt in Preact: G.Lib.ToastStore (rules), G.Lib.ToastLayer (the two viewports), G.Lib.Toast (look). Interactive: a click on a toast stops there. |
| Times | No time passed: 5000 ms stacked, 1500 ms anchored. A caller's time always wins; 0 stays until closed (2026-12-04-209-anchored-refusals-keep-caller-time). |
| Stack | Bottom left, 30 px in, on every screen (2026-12-04-209-toasts-bottom-left-everywhere). Limit 3, counted on the stack only; past it the oldest are limited (kept, hidden), their timers run on. |
| Pauses | Hover, focus and a background window pause the stack only; anchored toasts run on (2026-12-04-209-anchored-run-on-close-then-remove). Any stop of the run (pause menu, level-up draft, choice screens) holds the toasts showing; a toast raised during the stop runs (2026-12-04-209-no-swipe-pause-holds-toasts). |
| Not built | Swipe to dismiss; F6 and Tab into the toasts. A toast takes focus by a click only; Escape on it closes it (2026-12-04-209-toast-box-english-only-no-f6). |
| Close | A closed toast ends (its exit plays), then is removed; the same id again updates in place and restarts its time. |
| Text | The toast box is English-only (translate="no"). The updater countdown, the crash notice and "Reward claimed!" became English; toasts on deferred screens keep their Spanish until their phase. |
| Refusals | MenuCursor.refuse(text, anchor, time, tone) puts a refusal by the element refused, id "refusal:<screen>:<cursor id>". Refusals after a dialog stay in the stack. |
| Callers | Changed: the two 1 ms hacks (closeToast by id), readyToasts (all in one frame, the catch and keep-or-sell notices last), the refusal sites, the three Spanish lines. Every other caller is unchanged. |

## Slice opening (agreed, Jess 2026-12-03)
- Goal: G.UI.toast rebuilt on Base UI's toast behavior with our look, and the picked refusals anchored at their button.
- Done when: toasts fired together all show (up to 3) and none replaces another; the six refusal groups show by their
  button for 1500 ms; callers unchanged except the two 1 ms hacks and readyToasts; the board's Toast page approved;
  checks clean; changelog entry.
- End-goal test (headless, written first): three toasts in one frame all show; a fourth marks the oldest limited;
  hovering pauses the timers; an Unable to Afford click places its toast against the card clicked.
- Decision: 2026-12-03-209-toasts-replicate-base-ui.

Date: 2026-12-03, work (Quick). Source: base-ui.com/react/components/toast. Issue: #209. Precedent: #102 tooltips were
modelled on Base UI's Tooltip (decision 2026-12-01-102-tooltips-modelled-on-base-ui).

## What we have now
| Piece | Now |
|---|---|
| Call | `G.UI.toast(msg, ms = 2200, tone = '')` in js/ui/ui.js, tone `bad` = red rim |
| Element | One div, reused: a new toast replaces the one showing and restarts one timer |
| Look | js/ui/lib/primitives/toast/toast.css (CSS only, no toast.js): panel.clean, teal rim (red for bad), Michroma 20 on 30 px lines, max 720 px, bottom centre 30 px up, click-through, 0.2 s pop in, no exit animation |
| Layer | layer.toast = 60 (tooltip layer is 1000) |
| Callers | 87 call sites in js/ (10 in online screens, deferred). 60 use the 2200 ms default; the rest pick 1500 to 9000 ms, some through named constants (RESULT_TOAST_MS, READY_TOAST_MS, CATCH_TOAST_MS...) |
| Workarounds | game.js readyToasts staggers its own setTimeouts by READY_TOAST_MS so "ready to evolve" toasts do not replace each other |
| Strings | Several callers still pass Spanish literals (updater, goals, layout, crash notice) |

## What Base UI's toast does
See "What replicate Base UI brings over" below; the feature table that judged each feature against a click-through
toast was dropped when Jess ruled to replicate Base UI (2026-12-03).

## Shape if we follow the #102 precedent
```mermaid
flowchart LR
  callers["87 callers<br/>G.UI.toast(msg, ms, tone)"] --> layer["G.Lib.ToastLayer<br/>(behavior: Base UI manager, stack, timers, limit, upsert)"]
  layer --> look["G.Lib.Toast<br/>(look: ours)"]
  look --> css["toast.css<br/>(ours, reads the --toast-* variables)"]
```

## Rulings (Jess, 2026-12-03)
- The toast replicates Base UI's toast behavior as far as it can; the theme and styling are ours. Supersedes the
  per-feature questions asked earlier this session.
- So toasts are interactive (Base UI's model), not click-through. Click-through was the old CSS's choice (toast.css:
  "it lies over buttons, which still take the click"), never a ruling. Cost: a toast covers what is under it until it
  goes (the #139 Part F case: the level toast over EXP Bag in a small window).
- Mouse aim (#175) must account for a toast catching the pointer during a run.

## What "replicate Base UI" brings over (behavior)
From the docs page: one global manager (add returns an id, update, close one or all, promise); many toasts in one
viewport, newest at index 0; the collapsed stack with --toast-index, --toast-offset-y, --toast-height,
--toast-frontmost-height and data-behind, expanding on hover or focus (data-expanded); a limit, extras kept inert as
data-limited; add with an id already showing updates in place, restarts its timer and bumps updateKey; timeout default
5000 ms, 0 stays until closed; type to data-type; priority low (polite) or high (urgent); data-starting-style and
data-ending-style; Title, Description, Action and Close parts; swipe to dismiss with data-swipe-direction; F6 into the
toast region and back; anchored toasts (separate manager); custom data.

Read from Base UI's source (mui/base-ui master, toast/store.ts, provider/ToastProvider.tsx,
positioner/ToastPositioner.tsx, 2026-12-03):
- Limit default 3; timeout default 5000 ms.
- Timers pause while the viewport is hovered or focused, and while the window is out of focus; they resume with the
  time left (no extra time from repeated pauses). A touch outside the viewport ends the pause.
- A new toast goes to the front; past the limit the oldest are marked limited, never removed early.
- Closing a toast marks it ending (height 0) so the others close up, then removes it after its exit animation.
- Anchored toasts default to the anchor's top side, centred, and flip to avoid the window edge. They follow the anchor
  while it moves. When the anchor is gone or hidden the toast stays mounted and is marked anchor-hidden (for our CSS
  to hide it); its timer keeps running.
- Swipe is not built (2026-12-04-209-no-swipe-pause-holds-toasts), so its default directions were not read.

## Where Base UI's behavior meets our engine (rulings for veto)
- Built in Preact with htm and Signals like G.Lib.TooltipLayer; Base UI is React, so this is a rebuild, not an import.
- Look and behavior split like the tooltip: G.Lib.Toast (look), G.Lib.ToastLayer in js/ui/lib/behavior/, both in
  dev.html and NEED.
- G.UI.toast(msg, ms, tone) keeps its signature and adds a toast through the manager: msg is the description, ms the
  timeout, tone the type. No caller changes in this slice (superseded: see "Rules in force", Callers).
- A click on a toast stops there and never reaches the game or the button under it.
- readyToasts' stagger goes; it fires its toasts together.
- Callers' strings are not touched (the as-we-touch-it rule); a sweep is its own issue. Superseded for three local
  lines, which became English (2026-12-04-209-toast-box-english-only-no-f6).
- The library board gets a Toast page first, as the Tooltip page came before #102's build.

## Decisions that change behavior (asked plainly, no default)
1. Ruled (Jess, 2026-12-03): the default timeout is Base UI's 5000 ms (was 2200 ms; 60 of 87 callers pass no time).
   Callers that pass a time keep it.
2. Ruled (Jess, 2026-12-03): pausing the game does not pause toast timers. Superseded 2026-12-04: any stop of the
   run holds them (see "Rules in force").
4. Ruled (Jess, 2026-12-03): the stack sits bottom left.
3. Ruled (Jess, 2026-12-03): anchored toasts are built this slice, and some toasts move next to their button.

## Anchored toasts: which callers move
Ruled (Jess, 2026-12-03): anchored toasts last 1500 ms (amended 2026-12-04: a caller's time wins). These move next to
the button or card that was refused:
- "Unable to Afford" and "You cannot buy that" in every shop (gacha-ui buyItem, buyCountedItem, buyBerrySlot, buySlot;
  menu-team buyBox; shop-balls settle; shop-tms buy).
- The upgrade refusals (menu-upgrades refuse, menu-team refuseUpgradeSlot).
- Enter on a dimmed button (menu-cursor refuse).
- Evolve, Bag and Sell refusals (menu-team-evolve, menu-team-bag refuse, menu-team-sell refuse).
- Keep-or-sell refuse and NO_ROOM.
- Settings' "That key cannot be used".
Not picked, so they stay in the stack: inventory's ONE_STONE, group B (team menu slot moves), group C (buy successes).
An anchor that is redrawn or gone follows Base UI (marked anchor-hidden, timer runs on).

Candidates as offered:
Read from the local call sites (online and moderation screens left out, deferred).
| Group | Call sites | Anchor |
|---|---|---|
| A. Refusals at a button | Unable to Afford / You cannot buy that (gacha-ui buyItem, buyCountedItem, buyBerrySlot, buySlot; menu-team buyBox; shop-balls settle; shop-tms buy), menu-upgrades refuse, menu-team refuseUpgradeSlot, menu-cursor refuse (Enter on a dimmed button), menu-team-evolve (cannot evolve), menu-team-bag refuse, menu-team-sell refuse, keep-sell refuse and NO_ROOM, settings "That key cannot be used", inventory ONE_STONE | The button or card refused (mouse or cursor) |
| B. Slot moves in the team menu | menu-team drop: refusal, "Swapped slots", "Moved to Box N"; PICK_A_COPY (double-click, number key) | The slot dropped on, or the cell |
| C. Buy successes | Box N unlocked, Berry slot N unlocked, Team item slot N unlocked, Bought one X (with its ready text), a ball bought | The Buy button |
| Stays in the stack | Run events (bench faint, berry guard, Exp Candy), catch results, run-end catches and ready to evolve, Lessons Learned, keep-sell results, candy and fatigue results, TM learned for good, Sold X, account deleted, debug, updater, layout saved, starters | none |

Two callers fake a close with a 1 ms toast (updater's toast('', 1); menu-team-sell's standing prompt and toast(PROMPT, 1)). With a manager they close their own toast by id instead, so those two call sites change.

## Styling (ours)
Text size, the stack's look (offset, scale, fade), the tone colors, the enter and exit motion, the Close and Action
buttons' look, and placement (Base UI leaves position to our CSS). Worked out on the board's Toast page.
