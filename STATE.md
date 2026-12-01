# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-01, home (Claude Code). Branch: feature/102-tooltips (off feature/126-ui-work-2).

## START HERE
#102 (tooltips) built, feel-tested by Jess and closed: G.Lib.TooltipLayer (js/ui/lib/behavior/tooltip-layer.js, Base UI
placement and timing, Esc, data-tip) and G.Lib.Tooltip (the board look). Next: merge feature/102-tooltips into
feature/126-ui-work-2 (--no-ff), then #213 (split smoke-ui.js; first a flow filter so one flow runs alone: the smokes
are far too slow, Jess 2026-12-01), then #209 toasts. Smokes: `node tools/run-smokes.js <names>` alone, never beside
check.js. Untriaged: #183 #184 #185 #203.

## Watch
- Team grid: after using the keys, one mouse jump onto a cell may show no tooltip until the mouse moves again
  (CursorTip's cleanup on the mode switch). Not seen in Jess's feel test; smoke dropped it.
- The top bar's data-tip buttons are all hidden by css/bw-menu.css ("live in Settings").
- smoke-known-failures.json: smoke-ui's runs print "baseline entry no longer fails" for several shop entries; some
  look flaky (the local server drops requests: ERR_NO_BUFFER_SPACE). #213 sorts them.
- Run trace: a faint's attacker is unknown for a leader's move or a burn or poison tick (no attacker passed to hurt).
- Still stubbed: Ninjask and Shedinja (#142), Kingambit (#143), Annihilape, Wyrdeer (#178), Alcremie, Melmetal,
  Feebas Beauty; time lines (#101).
- Friendship and fatigue changes show on no run-end screen until #181.
- Taunt shows only its landing popup; no HUD chip for crit stages; old GymBrain gyms (3 to 8) ignore Taunt.
- gym-leader-mutate "melee cushion is off for a leader" is stale. pokebox-copies-mutate has 3 STALE obtain mutations.
- Starting moves act only with #150. Gen 8 and 9 learnsets look thin (imported moves are Gen 1 to 6).
- Run 3 (52 min, 8 gyms): 12,407 PokeCoins; Silver piles up (feeds #131); fire moves did 88% of damage.

## Open owner decisions
- #174 shiny catches. #164 sidegrades (own grilling); #165 open items.
  Type-to-material map and shop price (#163), "last Elite Four beaten" wording.
- #131 (Silver bonuses, shops 2 to 4 check), #49, #107, #86, #99, #93, #60. Tooltip pin and close icons (#158); #156.

Rules: CLAUDE.md.
