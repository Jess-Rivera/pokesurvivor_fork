# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-11-30, home (Claude Code). Branch: feature/138-146-lost-and-full-box (covers #138 to #146).

## START HERE
#139 8c part 1 (friendship and fatigue at run end, G.Friendship) feel-tested; part 2 BUILT and feel-tested 2026-11-30
(decision 2026-11-30-139-8c-items-bag-rulings): G.FatigueItems (js/systems/fatigue-items.js, save.fatigueItems), the Team menu's Bag button opens EXP Bag or
Items Bag (js/ui/menu-team-bag.js, renamed from menu-team-exp-bag.js), fatigue items cut 20/30/50% (Shift up to 10),
an evolution item dropped on a Pokemon starts its Evolve, Shop Fatigue Items heading. Plan: docs/AI Outputs/Issue-139/
139 - 8c Build Plan Part 2.md. Next: part 3 plan (bars and the down arrow, F9), then parts 4 (flags and ready popup
F12 F13) and 5 (run-end screen F14).
Then #142, #143 (#144 deferred). Merge to main only after #143.
#175 manual aim and #174 shiny catches need slice openings. #178 (Rage Fist, Psyshield Bash) filed.

## Watch
- Friendship and fatigue have no on-screen display until parts 3 and 5 (a fatigue item's toast shows before and
  after); G.Debug.friendship(slot, f, fatigue%) shows and sets them.
- Taunt shows only its landing popup (no look while it lasts); no HUD chip for crit stages; the old GymBrain gyms (3 to
  8) ignore Taunt; a leader values crit stages at 0. All listed in the Part D plan's "Not built".
- gym-leader-mutate "melee cushion is off for a leader" is stale (pattern not found). pokebox-copies-mutate has 3 STALE
  obtain mutations (older than today). leader-ai-mutate runs past 5 minutes; not run this session.
- Starting moves are bought and saved but act only with #150; a starting move override is not checked on evolve yet.
  Shedinja's greyed HP card waits on #142.
- Gen 8 and 9 learnsets look thin: the imported moves are all Gen 1 to 6 (89 from Gen 1).
- The EXP Bag popup covers the bottom right portraits until #158.
- PokeCoin income per run is estimated from the payout formula only (about 3,500 a full run); #166 replaces it.
- tools/smoke-ui.js has 15 old failures (run shop 9, catch window height 1, Shop: the "Buy 100k" label parse and 4
  Pokeball checks), no issue yet.
- Move Review list label fixed (a sign-off now shows on moves with a MOVE-INTENT entry); an error still shows by Save.

## Open owner decisions
- #174 shiny catches. #166 slice opening (goal, done, test). #164 sidegrades (own grilling); #165 open items.
  Type-to-material map and shop price (#163), "last Elite Four beaten" wording.
- #131 (Silver bonuses, shops 2 to 4 check), #49, #107, #86, #99, #93, #60. Tooltip pin and close icons; #156 close or keep.

Rules: CLAUDE.md.
