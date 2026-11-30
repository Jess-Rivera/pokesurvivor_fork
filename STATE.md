# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-11-30, home (Claude Code). Branch: feature/138-146-lost-and-full-box (covers #138 to #146).

## START HERE
#139 8c parts 1 and 2 feel-tested. Part 3 BUILT 2026-11-30 from assets/excalidraw/team-menu-v2.excalidraw (plan:
docs/AI Outputs/Issue-139/139 - 8c Build Plan Part 3.md; decision 2026-11-30-139-8c-part-3-display-rulings):
friendship as 8 binary hearts, the fatigue bar (color.statusSleep) with an 80% tick, tooltips on both, the exhausted
down arrow on every copy portrait (G.Friendship.isExhausted / copyIsExhausted, RoundPortrait `exhausted`), Bags label.
Jess's first feel test gave look fixes (hearts, marks, bottom deep end, fatigue border), built in b6c34f98: feel-tested
(good for now; top bar colour pass is #180). Part 4, the last 8c part, BUILT 2026-11-30 (Part 4.md; decision
2026-11-30-139-8c-part-4-rulings): in-run evolution flags (G.EvoFlags, copy key `z`, route `needs`) and one "is
ready to evolve!" toast per copy after a run. Jess feel-tests it, then 8c and #161 close. F14 moved to #181.
Then #142, #143 (#144 deferred). Merge to main only after #143.
#179 (Items Bag 4 x 5 grid) filed. #175 manual aim and #174 shiny catches need slice openings.

## Watch
- Still stubbed: Annihilape, Wyrdeer (#178), Alcremie (inventory work), Melmetal, Feebas Beauty; time lines (#101).
- Friendship and fatigue changes show on no run-end screen until #181; G.Debug.friendship(slot, f, fatigue%) sets them.
- The empty heart is an ink outline only (Jess named only the filled look). Marks moved on the short panel too.
- Taunt shows only its landing popup; no HUD chip for crit stages; old GymBrain gyms (3 to 8) ignore Taunt; a leader
  values crit stages at 0 (Part D plan "Not built").
- gym-leader-mutate "melee cushion is off for a leader" is stale. pokebox-copies-mutate has 3 STALE obtain mutations.
  leader-ai-mutate runs past 5 minutes; not run this session.
- Starting moves act only with #150; a starting move override is not checked on evolve. Shedinja's card waits on #142.
- Gen 8 and 9 learnsets look thin (imported moves are Gen 1 to 6).
- The EXP Bag popup covers the bottom right portraits until #158.
- PokeCoin income per run is estimated from the payout formula only (about 3,500 a full run); #166 replaces it.
- tools/smoke-ui.js has 15 old failures (run shop 9, catch window height 1, Shop labels and Pokeball checks), no issue.

## Open owner decisions
- #174 shiny catches. #166 slice opening (goal, done, test). #164 sidegrades (own grilling); #165 open items.
  Type-to-material map and shop price (#163), "last Elite Four beaten" wording.
- #131 (Silver bonuses, shops 2 to 4 check), #49, #107, #86, #99, #93, #60. Tooltip pin and close icons; #156 close or keep.

Rules: CLAUDE.md.
