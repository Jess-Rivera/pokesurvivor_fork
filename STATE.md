# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-07 (Claude Code, home). Branch: feature/236-run-review-design (off feature/126-ui-work-2).

## START HERE
#236 is open (End Run and EV screens from the UI library, the Morale panel in Run Review, includes #181).
Opening: docs/AI Outputs/Issue-236/236 - Slice Opening.md. Jess agreed D1 to D8 and answered Q1 to Q5.
Jess approved the mockups on 2026-12-07 (decision 2026-12-07-236-end-screen-mockup-picks):
- `mockups/end-run` (two tabs: Has EVs, No EVs), with the intro: dim, title slam, button CRT entry.
- `mockups/ev-screen` (Columns, Bar), and `pause.pokemonMorale` (was "Bond") on `mockups/pause` Run Review.
1. The agent writes the red end-goal tests (opening section 6). The tests use the name "Morale".
2. Then the build plan. The game code MUST NOT change before Jess approves the plan.
- `G.MenuTeamDetail.Stats` takes a `hexView` from the caller. #234 (Team menu chips) is still open.
- `tools/library/team-detail-draft.js` is not prettier-clean (from before #233).

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- DECISIONS.md (65 KB) and BALANCE.md (64 KB): Jess decides on a move of old entries to the archives.
- docs/HUD-STYLE.md still says `cursor.ring` marks the active roster circle. HUD-STYLE will retire, so it stays.

## Open owner decisions
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
