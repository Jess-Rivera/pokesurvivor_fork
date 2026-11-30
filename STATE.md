# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-11-30, home (Claude Code). Branch: feature/166-run-telemetry (main has #138 to #146 merged).

## START HERE
#166 run telemetry is BUILT (plan docs/AI Outputs/Issue-166/166 - Run Telemetry Plan.md rev 2; decision
2026-11-30-166-telemetry-rulings). Play on dev.html?dev, then G.Debug.runTrace('save'), move the file into
out/telemetry/, run node tools/telemetry-dashboard.js and commit both. #166 closes after two real runs and a read of
the dashboard together. smoke-run-trace covers every event (3 runs); check.js passes.
#139 and #161 closed; main has #138 to #146. #142, #143, #177, #178 wait for a later evolution branch (stubbed).
#182 builds the plan-checker agent (approved, decision 2026-11-30-plan-checker-approved). #175, #174 need openings.

## Watch
- Run trace: a faint's attacker is known for wild shots, contact and hazards (G.Log is on with ?dev); a leader's move or a
  burn or poison tick leaves it unknown (those paths pass no attacker to hurt).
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
- tools/smoke-ui.js has 16 old failures (run shop 9, catch window height 1, Shop 6: labels, Evolution Items 42 of 39, well ring, ball belt keys, mouse, Sell), no issue; same on the pre-#166 commit.

## Open owner decisions
- #174 shiny catches. #166 slice opening (goal, done, test). #164 sidegrades (own grilling); #165 open items.
  Type-to-material map and shop price (#163), "last Elite Four beaten" wording.
- #131 (Silver bonuses, shops 2 to 4 check), #49, #107, #86, #99, #93, #60. Tooltip pin and close icons; #156 close or keep.

Rules: CLAUDE.md.
