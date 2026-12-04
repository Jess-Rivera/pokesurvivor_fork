# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-04, work (Quick). Branch: feature/209-toasts (off feature/126-ui-work-2). No game code changed.

## START HERE
#209 toasts: the build plan is written and waits for Jess's approval:
docs/AI Outputs/Issue-209/209 - Toasts Build Plan.md, revision 4. It answers plan-checker's first check (Check.md: 1
blocker, 10 should-fix, 8 nits) and the targeted recheck (Recheck.md: 1 blocker, 4 should-fix, 5 nits); both reports
sit beside it. Next, in order:
1. If not done: the #209 body edit that adds "the keep-or-sell notice order" to the done-when's caller list.
2. Jess approves revision 4 (or edits it).
3. The build, tests first (18 smokes, toast-store harness and mutation runner, all named in the plan).

## #209 rulings (five decisions, 2026-12-03 and 2026-12-04)
Base UI's behavior, our look; interactive (a click stops on the toast); 5000 ms default, a caller's time wins; any stop
of the run (pause menu, level-up draft, choice screens) holds the toasts showing, new ones run; no swipe, no F6; focus
by a click only (Tab stays the game's); the toast box English-only (three local Spanish lines become English);
bottom left, 30 px in, on every screen; anchored refusals by their button, 1500 ms unless the caller passes a time;
limit 3 on the stack only.

## Also from 2026-12-04
- #218 run HUD layout (ready, under #126): compact roster top left, DPS panel place setting, bags bottom right.
  Decision 2026-12-04-126-run-hud-corners-layout; [Open] the default DPS place. Board: tools/library, Full Screen
  Mockups > In Run - Active (six tabs).
- Research: docs/AI Outputs/Issue-209/209 - HUD Layout Comparables.html (thin evidence; input only).

## Watch
- Laptop timing near the #213 limits (full suite 273.2 s at 4 lanes); #209 adds 17 smokes.
- No check now (on #110): movement rules from player-move-trace, a stunned leader attacking, and others listed there.
- Re-Do revives with a bare `invuln = 2` in player.js. EnemyMgr.separate ignores immovable (Elites get pushed).
- Still stubbed: Ninjask, Shedinja (#142), Kingambit (#143), Annihilape, Wyrdeer (#178), Alcremie, Melmetal, Feebas.

## Open owner decisions
#218 default DPS place; #174 shiny catches; #164 sidegrades; #165; #163 type-to-material map and shop price; "last
Elite Four beaten" wording; #131, #49, #107, #86, #99, #93, #60; #158 pin and close icons; #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
