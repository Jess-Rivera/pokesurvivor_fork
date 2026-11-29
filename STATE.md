# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-11-29, home (Claude Code). Branch: feature/138-146-lost-and-full-box (covers #138 to #146).
No branch rules file.

## START HERE
#141 Part D built (d44e4841): Barb Barrage poison bonus, Hyper Drill through shields, crit stages (10% each, cap 3) and
Dragon Cheer, Taunt (new status), Mimic (60 s copy). Rollout and Mimic kept; Rollout stays the flight placeholder until
the Quick Attack and Aerial Ace move skill family. Rulings: decision 2026-11-29-141-part-d-rulings; Jess approved the four
build calls (shield untouched, leaders can Mimic, the copy pauses on the bench, D1 and D2 stay signed off).
Next session first: Jess feel-tests and signs off Dragon Cheer, Taunt and Mimic in the Move Review page (status
proposed); the batch joins the learnsets when all are signed off. Then #141 closes.
Still open on this branch: #139 (8b, 8c), #140, #142, #143 (#144 deferred). Merge to main only after #143. #175 manual
aim and #174 shiny catches need slice openings.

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
- tools/smoke-ui.js has 15 old failures (run shop, catch window height, Shop balls), no issue yet.

## Open owner decisions
- #174 shiny catches. #166 slice opening (goal, done, test). #164 sidegrades (own grilling); #165 open items.
  Type-to-material map and shop price (#163), friendship calculation, fatigue numbers, "last Elite Four beaten" wording.
- #131 (Silver bonuses, shops 2 to 4 check), #49, #107, #86, #99, #93, #60. Tooltip pin and close icons; #156 close or keep.

Rules: CLAUDE.md.
