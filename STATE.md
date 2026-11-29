# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-11-29 (late), home (Claude Code). Branch: feature/138-146-lost-and-full-box (covers #138 to #146).
No branch rules file.

## START HERE
#139 8b is opened, ruled and planned; the build plan is approved (Jess 2026-11-29). Next session builds it, fresh:
docs/AI Outputs/Issue-139/139 - 8b Evolve Build Plan.md (parts A to E). Rulings: decision 2026-11-29-139-8b-evolve-rulings.
Tests written first, both red: docs/proposals/evolve-harness.js (skipped in check.js via KNOWN_STALE until built; remove
the entry when green) and tools/smoke-evolve.js (headless, its DOM names are in the plan).
Still open on this branch: #139 (8b build, 8c), #142, #143 (#144 deferred). Merge to main only after #143.
#175 manual aim and #174 shiny catches need slice openings.

## Watch
- Taunt shows only its landing popup (no look while it lasts); no HUD chip for crit stages; the old GymBrain gyms (3 to
  8) ignore Taunt; a leader values crit stages at 0. All listed in the Part D plan's "Not built".
- gym-leader-mutate "melee cushion is off for a leader" is stale (pattern not found, older than today). leader-ai-mutate
  runs past 5 minutes; not run this session.
- Starting moves are bought and saved but act only with #150. Shedinja's greyed HP card waits on #142.
- Gen 8 and 9 learnsets look thin: the imported moves are all Gen 1 to 6 (89 from Gen 1).
- tools/smoke-pause-menu.js throws in its EV screen section, and its stat hex check fails with per-copy upgrades (#170).
- The EXP Bag popup covers the bottom right portraits until #158.
- PokeCoin income per run is estimated from the payout formula only (about 3,500 a full run); #166 replaces it.
- tools/smoke-ui.js has 15 old failures (run shop 9, catch window height 1, Shop: the "Buy 100k" label parse and 4
  Pokeball checks), no issue yet.
- Move Review list label fixed (a sign-off now shows on moves with a MOVE-INTENT entry); an error still shows by Save.

## Open owner decisions
- #174 shiny catches. #166 slice opening (goal, done, test). #164 sidegrades (own grilling); #165 open items.
  Type-to-material map and shop price (#163), friendship calculation, fatigue numbers, "last Elite Four beaten" wording.
- #131 (Silver bonuses, shops 2 to 4 check), #49, #107, #86, #99, #93, #60. Tooltip pin and close icons; #156 close or keep.

Rules: CLAUDE.md.
