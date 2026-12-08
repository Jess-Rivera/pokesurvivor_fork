# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-08, session end (Claude Code, home). Branch: feature/239-240-settings-goals-library (off feature/126-ui-work-2).

## START HERE
The slice #239 + #240 is open: Settings, then Missions and Achievements, from the UI library. It is UI work only.
The board designs are picked, and Jess approved the build plan on 2026-12-08:
`docs/AI Outputs/Issue-239-240/239-240 Build Plan.md`. No game code changed yet.
1. Build the plan, Parts A to E, in a new session. The tests are written and fail on the current code:
   `node tools/run-smokes.js settings goals tooltips/delay-slider` (6 of 6 fail at the first missing seam).
2. The seams in plan section 2 are the contract of the tests. If the build needs other seams, change the tests and
   the plan together.
3. #254 (missions rework) and #255 (the Profile tab in the cloud phase) wait. #253 is ready.
- The board page `tools/library/levelup-mockups.js` still shows "Works on:" and "Team-wide". It is a board copy.
- `tools/library/team-detail-draft.js` is not prettier-clean (from before the pause menu rebuild).

## Owed by Jess
- Link #238 to #249, #251 and #252 as sub-issues of #126 (the hook blocks `gh api` writes). The commands are in chat
  (2026-12-08) and in the 2026-12-07 DEVLOG entry.
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- DECISIONS.md and BALANCE.md are over 60 KB, and DEVLOG.md is over 46 KB. Jess decides on a move of old entries to the archives.

## Open owner decisions
- #252: the text of the Cards Taken tooltip.
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- #237: the tooltip text, and the multipliers as numbers or as names.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
