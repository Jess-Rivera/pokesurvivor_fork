# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-08, session end (Claude Code, home). Branch: feature/126-ui-work-2 (after Jess merges #243 + #244).

## START HERE
The build of #243 + #244 is in commit aa7609da, and Jess passed the feel test. The next slice is #257.
1. Open #257 with Jess: the goal, the done-condition and the test, written first. Decision
   2026-12-08-244-camera-test-layer-line sets the layer line.
2. Branch: `git checkout -b feature/257-hud-overlay-parts` off `feature/126-ui-work-2`.
3. New bugs in Triage: #258 (shop type icons too big for their wells) and #259 (the pause roster keeps the old team).
- The board page `tools/library/levelup-mockups.js` still shows "Works on:" and "Team-wide". It is a board copy.
- `tools/library/team-detail-draft.js` is not prettier-clean (from before the pause menu rebuild).

## Owed by Jess
- Link #258 and #259 as sub-issues of #126 (the hook blocks `gh api` writes). The commands are in the 2026-12-08
  DEVLOG entry "#243 + #244 built and closed".
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- `run-review/run-review-look` failed one time in a full smoke run and passed alone. It may fail under load.
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- DECISIONS.md and BALANCE.md are over 60 KB, and DEVLOG.md is over 46 KB. Jess decides on a move of old entries to the archives.

## Open owner decisions
- #252: the text of the Cards Taken tooltip.
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- #237: the tooltip text, and the multipliers as numbers or as names.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
