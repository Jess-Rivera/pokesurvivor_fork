# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-08 (Claude Code, home). Branch: feature/239-240-settings-goals-library (off feature/126-ui-work-2).

## START HERE
The slice #239 + #240 is open: Settings, then Missions and Achievements, from the UI library. It is UI work only.
Rulings: decisions 2026-12-08-239-240-slice-opening and 2026-12-08-254-missions-rework-own-branch. No code changed yet.
1. The agent makes the board mockups of the two screens (pattern: `tools/library/levelup-mockups.js`).
   Jess picks a design. Then the build plan.
2. #254 (missions rework) gets its own branch later. The grilling findings and the open branches O1 to O13 are in
   `docs/AI Outputs/Issue-254/254 - Grilling Findings.md`.
3. #253 removes the chip CSS that the old Pokedex left (`.chip.icon`, `.type-chip`, `.bst-chip`, `.bst-grid`).
- The board page `tools/library/levelup-mockups.js` still shows "Works on:" and "Team-wide". It is a board copy.
- The 2026-12-07 library audit is in docs/AI Outputs/Issue-126/126 - Library Audit.md. It filed #238 to #249.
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
