# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-01, home (Claude Code). Branch: chore/213-split-smoke-ui (off feature/126-ui-work-2, not pushed).

## START HERE
Quick, first session back (2 weeks away): read amazon-quick-catch-up.md after this file.
#213 smoke rebuild, every old smoke migrated. Runner `node tools/run-smokes.js [area or test] [--failed] [--lanes N]`:
308 tests, all green in about 110 s (catch window border left as it is, Jess; the test measures the outer
edge). The old runner and known-failures file are deleted. Left in #213: the
harness and check.js review, the mutation pass, docs (Jess approved the ledger deletes). Menu keys need tapKey
(lib/setup.js). Rules: decision 2026-12-01-213-smoke-tests-four-rules. Then #209 toasts. Untriaged: #183 #184 #185 #203.

## Watch
- status-fx/enemy-status-places failed once in four full runs (freeze and trap drawn off their spot, sheets loaded).
- Deletions waiting for Jess's review at the #213 close: the ledger's delete rows (leader overlay frame count and quiet
  pause, Brock's gym run, two berry rules, all of smoke-move-review, 41 run-trace checks, 8 hud-overlay checks:
  the dev HUD toggle, the kit-file overlap, and the opt-in --built index.html checks, proposed for tools/build.js;
  2 pause-menu checks: the move list scroll-hide that never ran, the old Team sheet's class icons; 4 ui checks: the
  old pause sheet twice, G.Debug.catchMath, the input-module wiring).
- Team grid: after using the keys, one mouse jump onto a cell may show no tooltip until the mouse moves again.
- The top bar's data-tip buttons are all hidden by css/bw-menu.css ("live in Settings").
- Run trace (dev tool): a leader's move or a burn or poison tick faints with no attacker (none passed to hurt).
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
