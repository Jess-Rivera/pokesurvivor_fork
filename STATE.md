# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-07 (Claude Code, home). Branch: feature/236-run-review-design (off feature/126-ui-work-2).

## START HERE
#236 is closed. End Run, the EV screen and the Run Review Morale panel use the UI library, and `SlantedButton` is gone.
1. Jess merges feature/236-run-review-design into feature/126-ui-work-2 (`--no-ff`, "Merge #236: ...").
2. Pick the next #126 child from TODO.md. #237 (the Morale panel tooltips) is new and ready.
- `G.MenuTeamDetail.Stats` takes a `hexView` from the caller. #234 (Team menu chips) is still open.
- `tools/library/team-detail-draft.js` is not prettier-clean (from before the pause menu rebuild).
- `createButtonRow` (js/ui/hud-kit.js) has a no-focus state (`NO_FOCUS`). End Run uses it. The EV screen does not.

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- DECISIONS.md (65 KB) and BALANCE.md (64 KB): Jess decides on a move of old entries to the archives.
- docs/HUD-STYLE.md still says `cursor.ring` marks the active roster circle. HUD-STYLE will retire, so it stays.

## Open owner decisions
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- #237: the tooltip text, and the multipliers as numbers or as names.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
