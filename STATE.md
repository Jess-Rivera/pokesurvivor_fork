# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-19, graph grammar dropped for #130 (Quick, work). Branch: explore/130-test-maps.

## START HERE
Maps are the work now (#130). On 2026-12-19 Jess dropped the graph grammar (decision 2026-12-19-130-drop-graph-grammar). The record is in `docs/AI Outputs/Issue-130/130 - Scrapped Ideas.md`.
1. Next: select a method for `generate` in `tools/map-graph.js`. The G rules G1 to G14 stay.
2. Methods A (cyclic generation), C (abstract grid) and D (patch the chain generator) are in talk 3, "The chain generator does not scale".
3. Two ideas from the chat of 2026-12-19 are in no file yet: plain ordered steps (spine, bypasses, wrong turns, loop backs, shortcut), and hand graphs for each gym.
- Talks 1 to 3 and the main Open list: `130 - Game Direction and Maps.md` (add no more talks to it).
- The lab is `tools/map-graph.js` and `tools/map-graph.html`. Only the inside of `generate` changes.
- The heightmap (`tools/gen_heightmap.py`) is on hold. #257 and the other UI slices wait. #260 and #259 are still open.

## Done this session
- Jess dropped the graph grammar and the Kiberon editor. Decision 2026-12-19-130-drop-graph-grammar supersedes part of 2026-12-11-130-room-graph-grammar.
- The grammar sections of talk 3 moved to `130 - Scrapped Ideas.md`. The agent deleted the talk 4 file (Jess asked).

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
- #130: the Open list of talk 3.
- #252: the text of the Cards Taken tooltip.
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- #237: the tooltip text, and the multipliers as numbers or as names.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
