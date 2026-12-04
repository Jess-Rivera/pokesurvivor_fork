# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-04, work (Quick). Branch: feature/209-toasts, merging into feature/126-ui-work-2.

## START HERE
#209 toasts is built (plan parts A to L), checks are clean and Jess has feel-tested it. If not done yet, in order:
1. Commit and push (`git status` first; the commands are in this session's chat).
2. Post docs/AI Outputs/Issue-209/209 - Close Comment.md on #209, remove `ready`, close #209. Post the #158 note
   about the close X.
3. `git checkout feature/126-ui-work-2`, `git merge --no-ff feature/209-toasts -m "Merge #209: ..."`, push.
4. Next slice, picked at catch-up: #218 run HUD layout (ready; until it lands, toasts cover the lower roster rows in
   a run), #219 renames (ready), #214 held move list (ready). Triage #215 #216 #183 #184 #185 #203.

## #209 as built
G.Lib.ToastStore, ToastLayer and Toast in js/ui/lib. Rules in force: docs/AI Outputs/Issue-209/209 - Base UI Toast
Reference.md; the look is the board's Toast page. Refusals go through G.Lib.MenuCursor.refuse(text, anchor, time,
tone). Still in the stack, not in the plan's table: the Team menu's Pokemon drop refusal and the Inventory's.

## Watch
- Smoke timing is judged at home (decision 2026-12-04-209-smoke-timing-on-the-home-machine). If
  shop/ball-arrows-reach-cards is slow at home too, split it at card 10.
- pause-menu.js finishedOnTime averages frame times, so one stall reads as many late frames. toast/default-times
  counts frames instead (lib/toast.js endedOnTime).
- No check now (on #110): movement rules from player-move-trace, a stunned leader attacking, and others listed there.
- Re-Do revives with a bare `invuln = 2` in player.js. EnemyMgr.separate ignores immovable (Elites get pushed).
- Still stubbed: Ninjask, Shedinja (#142), Kingambit (#143), Annihilape, Wyrdeer (#178), Alcremie, Melmetal, Feebas.

## Open owner decisions
#218 default DPS place; #174 shiny catches; #164 sidegrades; #165; #163 type-to-material map and shop price; "last
Elite Four beaten" wording; #131, #49, #107, #86, #99, #93, #60; #158 pin and close icons; #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
