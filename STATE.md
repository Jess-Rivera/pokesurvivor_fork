# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-09, map design talk for #130 (Claude Code, home). Branch: explore/130-test-maps.

## START HERE
Jess merged `feature/126-ui-work-2` into main. Jess wants game function before UI, and maps are the work now (#130).
1. Read `docs/AI Outputs/Issue-130/130 - Game Direction and Maps.md`. It holds the full talk.
2. Jess thinks about the heightmap (`tools/gen_heightmap.py`) first. Start with the Open list of that file.
3. This is the plan and talk phase. Do not write code or make a map until Jess asks.
- #257 and the other UI slices wait. #260 and #259 (two menu bugs) are still open.
- Jess found the gym work (#111) too large for now.
- The board page `tools/library/levelup-mockups.js` still shows "Works on:" and "Team-wide". It is a board copy.
- `tools/library/team-detail-draft.js` is not prettier-clean (from before the pause menu rebuild).

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1). Wait for the #130 heightmap decision.

## Watch
- `run-review/run-review-look` and `move-shop/tr-shop-look` (the portrait shimmer) can fail in a group run and pass alone.
- `move-shop/tr-shop-opens-and-closes` draws random TRs. It fails when Squirtle can learn none of them.
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- DECISIONS.md and BALANCE.md are over 60 KB, and DEVLOG.md is over 46 KB. Jess decides on a move of old entries to the archives.

## Open owner decisions
- #252: the text of the Cards Taken tooltip.
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- #237: the tooltip text, and the multipliers as numbers or as names.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
