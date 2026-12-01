# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-01, home (Claude Code). Branch: feature/206-main-menu-preact (off feature/126-ui-work-2).

## START HERE
Build #206 (126b) in a NEW session: the plan is approved by Jess's answers, checked, and committed:
docs/AI Outputs/Issue-126/126b - Main Menu Preact Plan.md (Check.md beside it). Main Menu rows and region picker onto
Preact and G.Lib.MenuCursor, same look; three ruled key and mouse changes (decision
2026-12-01-206-main-menu-keys-match-the-other-menus). Tests first in tools/smoke-ui.js regionFlow. New rule: Spanish
goes as we touch it (strings, comments, unclear names; decision 2026-12-01-spanish-goes-as-we-touch-it); #207 retires
the language option, #208 GEN_NAMES later. At close: the --no-ff merge back into feature/126-ui-work-2. #182 closed.
Smokes: `node tools/run-smokes.js <names or menus>` alone, never beside check.js. Untriaged: #183 #184 #185 #203.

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
- Run 3 (52 min, 8 gyms): 12,407 PokeCoins (239/min); Silver piles up (6,810 by shop pair 9, feeds #131); fire moves
  did 88% of damage; knockback, heal, ailment, delay cards almost never picked.
- tools/smoke-ui.js has 16 old failures (run shop 9, catch window height 1, Shop 6: labels, Evolution Items 42 of 39, well ring, ball belt keys, mouse, Sell), no issue; same on the pre-#166 commit.

## Open owner decisions
- #174 shiny catches. #164 sidegrades (own grilling); #165 open items.
  Type-to-material map and shop price (#163), "last Elite Four beaten" wording.
- #131 (Silver bonuses, shops 2 to 4 check), #49, #107, #86, #99, #93, #60. Tooltip pin and close icons; #156 close or keep.

Rules: CLAUDE.md.
