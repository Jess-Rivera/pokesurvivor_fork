# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-11-30, home (Claude Code). Branch: feature/166-run-telemetry (main has #138 to #146 merged).
#166 slice opened 2026-11-30 (goal, done, test in the issue body); next: the prose plan, then the test, then the build.

## START HERE
#139 (S8: candy, Evolve, friendship and fatigue) is DONE and closed 2026-11-30 with #161; Jess feel-tested 8c part 4
(in-run evolution flags G.EvoFlags, copy key `z`, the ready toast; decision 2026-11-30-139-8c-part-4-rulings).
Follow-ups filed: #181 run-end screen friendship and fatigue (was part 5, F14), #180 top bar colour pass, both under
#126; #177 Luxury Ball and #178 Rage Fist / Psyshield Bash are now unblocked; #179 Items Bag grid.
Jess 2026-11-30: this branch merges to main now. #142, #143, #177 and #178 drop back in the queue (a later
evolution branch); Nincada and Kingambit stay stubbed ("later update"). Next branch is a break from evolution: Jess
picks (suggested #166 telemetry). #144 deferred. #175 manual aim and #174 shiny catches need slice openings.

## Watch
- Still stubbed: Ninjask and Shedinja (#142), Kingambit (#143), Annihilape, Wyrdeer (#178), Alcremie (inventory work), Melmetal, Feebas Beauty; time lines (#101).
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
