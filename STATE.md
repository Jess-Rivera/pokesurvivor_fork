# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-09, session end (Claude Code, home). Branch: feature/222-bond-pick-library.

## START HERE
Jess's order: #222 (the bond pick screen), then the merge of `feature/126-ui-work-2` into main, then #257 on the
next parent branch. The #222 opening is half done (decision 2026-12-09-222-bond-pick-slice-opening).
1. Ask Jess the two open items. The way back to a held bond: a pause menu button, a HUD key, or both. The refusal
   reasons: how many, and the text of each.
2. Write the goal, the done-condition and the test into the #222 issue body. The test is a new smoke in
   `tools/smokes/bond/`. It also covers the "Later" exit and the way back.
3. Then the prose plan in `docs/AI Outputs/Issue-222/`. The board tab "Step 1: A or B" shows the step 1 slots.
4. #259 (the pause roster keeps the old team) waits in Triage. It has no parent issue.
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
