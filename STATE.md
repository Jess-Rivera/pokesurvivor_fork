# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-03, work (Quick). Branch: feature/209-toasts (off feature/126-ui-work-2). No game code changed.

## START HERE
#209 toasts: the slice is opened and the board's Toast page is approved (tools/library, Primitives > Toast). Next is
the build plan (game code, propose-and-approve), written from docs/AI Outputs/Issue-209/209 - Blast Radius.md. Before
the plan, Jess answers its two decisions:
1. Where the stack sits during a run: bottom left covers the team roster, held items and berry bag
   (.hud-roster). Options: bottom left everywhere, top left in a run, or bottom left raised above the roster.
2. The done-when wording: "callers unchanged except the two 1 ms hacks, readyToasts and the refusal sites, which pass
   their button" (an anchored toast needs its button). Update #209's body once agreed.
Then the plan, plan-checker on it, then the build with tests written first (the Blast Radius names them).

## #209 rulings so far (decision 2026-12-03-209-toasts-replicate-base-ui)
Replicate Base UI's toast behavior, our look; interactive (a click stops on the toast); timeout 5000 ms (callers that
pass one keep it); game pause does not pause toasts; bottom left; anchored refusals 1500 ms by their button; an anchor
redrawn or gone follows Base UI (hidden, timer runs on). Source read from mui/base-ui (store.ts, ToastRoot,
ToastProvider, ToastPositioner): limit 3, pause on hover, focus and a background window, swipe down or right.

## Watch
- Swipe default is down or right; from the bottom left, left or down may feel better (tune on the board).
- Laptop timing near the #213 limits (full suite 273.2 s at 4 lanes, two tests at 9.0 s of 10 s).
- No check now (on #110): movement rules from player-move-trace, a stunned leader attacking, and others listed there.
- Re-Do revives with a bare `invuln = 2` in player.js. EnemyMgr.separate ignores immovable (Elites get pushed).
- Still stubbed: Ninjask, Shedinja (#142), Kingambit (#143), Annihilape, Wyrdeer (#178), Alcremie, Melmetal, Feebas.

## Open owner decisions
#174 shiny catches; #164 sidegrades; #165; #163 type-to-material map and shop price; "last Elite Four beaten"
wording; #131, #49, #107, #86, #99, #93, #60; #158 pin and close icons; #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
