# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-04, work (Quick). Branch: feature/209-toasts (off feature/126-ui-work-2). No game code changed.

## START HERE
#209 toasts: slice open, the board's Toast page approved, the done-when agreed (2026-12-04, in #209's body). Next is
the build plan (game code, propose-and-approve) from docs/AI Outputs/Issue-209/209 - Blast Radius.md, then
plan-checker, then the build with tests written first. Open before the plan, in decision
2026-12-04-209-no-swipe-pause-holds-toasts: which stops hold the timers (pause menu only, or the level-up draft and
choice screens too), and whether a toast raised while the run is stopped runs or holds.

## #209 rulings so far (decisions 2026-12-03 and 2026-12-04, #209)
Replicate Base UI's toast behavior, our look; interactive (a click stops on the toast); timeout 5000 ms (callers that
pass one keep it); pausing the run holds the timers; no swipe; bottom left on every screen (the run HUD moves under
#218); anchored refusals 1500 ms by their button; an anchor redrawn or gone follows Base UI (hidden, timer runs on).
From mui/base-ui (store.ts, ToastRoot, ToastProvider, ToastPositioner): limit 3, pause on hover, focus and a
background window.

## Watch
- Laptop timing near the #213 limits (full suite 273.2 s at 4 lanes, two tests at 9.0 s of 10 s).
- No check now (on #110): movement rules from player-move-trace, a stunned leader attacking, and others listed there.
- Re-Do revives with a bare `invuln = 2` in player.js. EnemyMgr.separate ignores immovable (Elites get pushed).
- Still stubbed: Ninjask, Shedinja (#142), Kingambit (#143), Annihilape, Wyrdeer (#178), Alcremie, Melmetal, Feebas.

## Open owner decisions
#174 shiny catches; #164 sidegrades; #165; #163 type-to-material map and shop price; "last Elite Four beaten"
wording; #131, #49, #107, #86, #99, #93, #60; #158 pin and close icons; #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
