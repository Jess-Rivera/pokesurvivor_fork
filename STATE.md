# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-04, work (Quick). Branch: feature/209-toasts (off feature/126-ui-work-2). No game code changed.

## START HERE
#209 toasts: slice open, Toast page approved, done-when agreed, every ruling in (2026-12-04). The build plan is
written: docs/AI Outputs/Issue-209/209 - Toasts Build Plan.md, revision 3 (plan-checker's first check: not ready,
1 blocker, 10 should-fix, 8 nits, all answered). Next: Jess runs the #209 body edit (two Spanish callers join the
done-when), a second plan-checker run (fresh agent), Jess approves, then the build with the tests written first.

## #209 rulings so far (decisions 2026-12-03 and 2026-12-04, #209)
Replicate Base UI's toast behavior, our look; interactive (a click stops on the toast); timeout 5000 ms (callers that
pass one keep it); any stop of the run holds the toasts showing, new ones run; no swipe, no F6; the toast box English-only; bottom left on every screen (the run HUD moves under
#218); anchored refusals by their button, 1500 ms unless the caller passes a time; an anchor redrawn or gone follows Base UI (hidden, timer runs on).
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
