# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-11-29 (night, 8c opening), home (Claude Code). Branch: feature/138-146-lost-and-full-box (covers #138 to #146).

## START HERE
#139 8c slice opening is AGREED (2026-11-29): goal, done, test F1 to F14 on #139; decisions
2026-11-29-139-8c-opening-rulings and 2026-11-29-139-8c-feat-lines; record docs/AI Outputs/Issue-139/139 - 8c
Friendship Slice Opening.md. Next session: the 8c build plan (prose, in parts, for Jess's OK), then tests first.
Then #142, #143 (#144 deferred). Merge to main only after #143.
#175 manual aim and #174 shiny catches need slice openings. #178 (Rage Fist, Psyshield Bash) filed.

## Watch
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
