# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-03, work (Quick). Branch: feature/126-ui-work-2 (#213 merged into it with --no-ff).

## START HERE
#213 is closed (close comment posted, the deletes table in it). Next is #209 toasts: look at Base UI's toast first,
then the slice opening (goal, done-when, end-goal test), then
`git checkout -b feature/209-toasts` off feature/126-ui-work-2.
Needs triage first or alongside: #215 (mutation run speed), #216 (post-build check for the built index.html),
#203 (HUD cooldown ring), #183, #184, #185.

## Watch
- Laptop timing is close to the #213 targets: full suite 273.2 s at 4 lanes (limit 5 min), and
  pause-detail/stat-hex-corner-tooltips and gym/misty-win both took 9.0 s (limit 10 s). Look tests run on the home
  machine only.
- No check now (listed on #110): 11 movement rules from player-move-trace's lost golden replay, a leader attacking
  while stunned, an inactive slot reading the card-changed def, the Decider reading Belief not Info; player-entity's
  takeSlotInput and shakeStep.
- #204 also holds two redundant move-sim branches (upkeepPersistent stun and faint, routed in flinch).
- weather-end-clear-sky still reads from Node and pins card timings (left as is, Jess).
- Re-Do revives with a bare `invuln = 2` in player.js (no named constant).
- immovable is "no knockback, no push" but EnemyMgr.separate ignores it (Elites get pushed): maybe an issue.
- Still stubbed: Ninjask, Shedinja (#142), Kingambit (#143), Annihilape, Wyrdeer (#178), Alcremie, Melmetal, Feebas.

## Open owner decisions
#174 shiny catches; #164 sidegrades; #165; #163 type-to-material map and shop price; "last Elite Four beaten"
wording; #131, #49, #107, #86, #99, #93, #60; #158 pin and close icons; #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
