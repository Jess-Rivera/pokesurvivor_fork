# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-02, home (Claude Code). Branch: chore/213-split-smoke-ui (off feature/126-ui-work-2).

## START HERE
#213 harness rewrites are run and green: check.js passed after one fix (player-entity compared the DODGE getter by
identity), and all 41 docs/proposals/*-mutate.js catch every mutant (8 dead ones removed, 21 stale ones refreshed;
commit f0582821). Jess was running `node tools/run-smokes.js` at session end (was 307 / 307): if it came back bad,
that is the first job.

## Then, to close #213
The `--failed` self-test; TEST-FIRST's old "file:// and http" line; the close comment (ledger deletes, lane count,
bugs found, the mutation pass numbers); then the --no-ff merge into feature/126-ui-work-2 (Jess). Then #209 toasts.

## Watch
- No check now (listed on #110): 11 movement rules from player-move-trace's lost golden replay, a leader attacking
  while stunned, an inactive slot reading the card-changed def, the Decider reading Belief not Info; player-entity's
  takeSlotInput and shakeStep.
- #215: a full mutation pass is about 9 min, 424 s of it leader-ai-mutate.
- #204 now also holds two redundant move-sim branches (upkeepPersistent stun and faint, routed in flinch).
- gym/misty-win took 9.0 s on the laptop (limit 10 s). weather-end-clear-sky still reads from Node and pins card
  timings (left as is, Jess).
- Re-Do revives with a bare `invuln = 2` in player.js (no named constant).
- immovable is "no knockback, no push" but EnemyMgr.separate ignores it (Elites get pushed): maybe an issue.
- Still stubbed: Ninjask, Shedinja (#142), Kingambit (#143), Annihilape, Wyrdeer (#178), Alcremie, Melmetal, Feebas.

## Open owner decisions
#174 shiny catches; #164 sidegrades; #165; #163 type-to-material map and shop price; "last Elite Four beaten"
wording; #131, #49, #107, #86, #99, #93, #60; #158 pin and close icons; #156.

Rules: CLAUDE.md (trimmed 2026-12-02). Tests: decision 2026-12-02-213-the-retune-test.
