# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-08, session end (Claude Code, home). Branch: feature/126-ui-work-2 (after Jess merges #243 + #244).

## START HERE
#243 + #244 are merged, and #258 is fixed. Jess's order: #222 (the bond pick screen), then the merge of
`feature/126-ui-work-2` into main, then #257 on the next parent branch.
1. Open #222 with Jess: the goal, the done-condition and the test, written first. One decision: the board design
   (`tools/library/bond-draft.js`: one popup, the team rows, a "Bond move?" confirm) or a reskin of the two steps.
2. Branch: `git checkout -b feature/222-bond-pick-library` off `feature/126-ui-work-2`.
3. #259 (the pause roster keeps the old team) waits in Triage. It has no parent issue.
- The board page `tools/library/levelup-mockups.js` still shows "Works on:" and "Team-wide". It is a board copy.
- `tools/library/team-detail-draft.js` is not prettier-clean (from before the pause menu rebuild).

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- `run-review/run-review-look` and `move-shop/tr-shop-look` (the portrait shimmer) can fail in a group run and pass alone.
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- DECISIONS.md and BALANCE.md are over 60 KB, and DEVLOG.md is over 46 KB. Jess decides on a move of old entries to the archives.

## Open owner decisions
- #252: the text of the Cards Taken tooltip.
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- #237: the tooltip text, and the multipliers as numbers or as names.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
