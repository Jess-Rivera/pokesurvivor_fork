# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-02, work (Quick). Branch: chore/213-split-smoke-ui (off feature/126-ui-work-2).

## START HERE
The #213 harness rewrites (about 60 docs/proposals files and their mutate files) are written but NOT run; they came
from parallel Quick batches, 12 of them rewritten whole by hand. Before anything else at home:
1. `npm run format`, then `node tools/check.js` (it now FAILS on lint errors and format drift).
2. The riskiest harnesses first: boss-owner, team-cards, player-move-trace, player-entity, pokebox-copies, gym-leader,
   leader-stats, status-sliceC, gyms-only, items-f1, item-batch1, status-sliceE1, shops, move-selfcast, leader-ai.
3. Every docs/proposals/*-mutate.js: remove any mutant now MISSED (only a cut check caught it); refresh STALE ones.
   Expect leader-ai "the Decider reads Info directly" and team "the lock is 4 s / 0 s", "the i-frames are 1 s".
4. `node tools/run-smokes.js` (was 307 / 307 on the laptop before the rewrites).
What each batch changed, and what it was least sure of: docs/AI Outputs/Issue-213/Harness rewrite reports.md. The
verdicts and rulings: Check ledger.md in the same folder.

## Then, to close #213
Mutation pass plan; the `--failed` self-test; TEST-FIRST's old "file:// and http" line; the close comment (ledger
deletes, lane count, bugs found); then the --no-ff merge into feature/126-ui-work-2 (Jess). Then #209 toasts.

## Watch
- team-harness still pins SWAP_LOCK 5 and SWAP_IFRAME 0.5 (the retune decision's own example): fix it.
- player-move-trace lost its golden replay: 11 movement rules (push, stun, confusion, daze, dodge, ice glide...) and
  player-entity's takeSlotInput and shakeStep have no check now (#110).
- gym/misty-win took 9.0 s on the laptop (limit 10 s). weather-end-clear-sky still reads from Node and pins card
  timings (left as is, Jess).
- Re-Do revives with a bare `invuln = 2` in player.js (no named constant).
- immovable is "no knockback, no push" but EnemyMgr.separate ignores it (Elites get pushed): maybe an issue.
- Still stubbed: Ninjask, Shedinja (#142), Kingambit (#143), Annihilape, Wyrdeer (#178), Alcremie, Melmetal, Feebas.

## Open owner decisions
#174 shiny catches; #164 sidegrades; #165; #163 type-to-material map and shop price; "last Elite Four beaten"
wording; #131, #49, #107, #86, #99, #93, #60; #158 pin and close icons; #156.

Rules: CLAUDE.md. Tests: decision 2026-12-02-213-the-retune-test.
