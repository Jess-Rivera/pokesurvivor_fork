# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-11, map talk 4 for #130 (Quick, work). Branch: explore/130-test-maps.

## START HERE
Maps are the work now (#130). Jess is learning the Kiberon editor (https://gg.kiberonlabs.com). The grill of the grammar rule set waits until Jess knows the editor.
1. Read `docs/AI Outputs/Issue-130/130 - Talk 4 Kiberon Walkthrough.md`: the Kiberon terms, the rules so far, and 3 problems.
2. The spine works in the editor: Start, 6 Path nodes, Gym (rules Extend and Seal, strategy `priority`).
3. Next: test the Bypass fix (map the two Path nodes in its RHS). Run with Bypass off, then Max apps 1, then 5. Check if two bypasses can go on one link.
4. Then the next rules: wrong turn (G10), loop back (G11), shortcut (G8) and lock (G5).
5. After the walkthrough, grill the rule set.
- Talks 1 to 3 and the main Open list: `130 - Game Direction and Maps.md` (39.6 KB, add no more talks to it).
- The lab is `tools/map-graph.js` and `tools/map-graph.html`. Only the inside of `generate` changes for the grammar.
- The heightmap (`tools/gen_heightmap.py`) is on hold. #257 and the other UI slices wait. #260 and #259 are still open.

## Done this session
- Talk 4 file: the Kiberon walkthrough. Talk 3 Open list: 2 items closed by decision 2026-12-11-130-room-graph-grammar.
- Jess leans to a shared base rule set plus 1 or more signature rules for each gym map. Not a ruling.

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- `run-review/run-review-look` and `move-shop/tr-shop-look` (the portrait shimmer) can fail in a group run and pass alone.
- `move-shop/tr-shop-opens-and-closes` fails when Squirtle can learn none of the random TRs.
- If spotdl fails, tell the agent (the spaCy install upgraded `anyio` to 4.16).
- DECISIONS.md and BALANCE.md are over 60 KB. Jess decides on a move of old entries to the archives.
- DEVLOG.md is at about 40 KB. Rotate it at the next wrap-up.

## Open owner decisions
- #130: the Open lists of talk 3 and talk 4.
- #252: the text of the Cards Taken tooltip.
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- #237: the tooltip text, and the multipliers as numbers or as names.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
