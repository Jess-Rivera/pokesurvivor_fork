# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-06 (Claude Code, home). Branch: feature/233-pause-menu-library (off feature/126-ui-work-2).

## START HERE
#233 (the pause menu rebuilt from the UI library, covers #227): Jess approved the build plan. Next: the build.
1. Read the plan: `docs/AI Outputs/Issue-233/233 - Pause Menu Build Plan.md` (parts P1 to P17, tests in section 4).
2. The done-condition (D1 to D14) is on #233. Rulings: decision 2026-12-06-233-build-plan-rulings.
3. The end-goal tests are written and red: `tools/smokes/pause/opening-steps.js` and
   `tools/smokes/pause-inventory/store-tooltips.js`. Both MUST pass after the build.
4. Build, then update the smokes in place (section 4). Remove the four smokes that test the End Run ask in the ball.
- #236: Run Review gets its own design (filed this session, ready).
- #234: the type chips of the Team menu end under the corner of the top bar (ready).

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- DECISIONS.md (65 KB) and BALANCE.md (64 KB): Jess decides on a move of old entries to the archives.

## Open owner decisions
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
