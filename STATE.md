# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-08 (Claude Code, home). Branch: feature/241-242-remove-old-screens (off feature/126-ui-work-2).

## START HERE
#241 and #242 are closed. The old Pokedex, News and Support screens and `js/data/funding.js` are removed.
`js/data/changelog.js` stays: the build stamp in `js/core/debug-run-trace.js` reads it.
1. Jess merges feature/241-242-remove-old-screens into feature/126-ui-work-2 (`--no-ff`).
2. The next slice is #239 + #240: Settings, then Missions and Achievements.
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
- DECISIONS.md and BALANCE.md are over 60 KB: Jess decides on a move of old entries to the archives.

## Open owner decisions
- #252: the text of the Cards Taken tooltip.
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- #237: the tooltip text, and the multipliers as numbers or as names.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
