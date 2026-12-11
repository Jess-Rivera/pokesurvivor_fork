# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-11, map talk 3 for #130 (Quick, work). Branch: explore/130-test-maps.

## START HERE
Maps are the work now (#130). This is still the plan and talk phase.
1. Read talk 3 in `docs/AI Outputs/Issue-130/130 - Game Direction and Maps.md`, then its Open list.
2. Jess dropped the chain generator. It breaks above N 14: rejoins become shortcuts, and the maps are not planar.
3. Next: grill the rule set of the graph grammar (bypass, wrong turn, loop back, shortcut, lock). For each rule: what it matches, what it adds, which rule it keeps true, and how often it fires.
4. Put talk 4 in a new file in `docs/AI Outputs/Issue-130/`. The talk file is at 39.6 KB.
- The lab is `tools/map-graph.js` and `tools/map-graph.html`. Only the inside of `generate` changes for the grammar.
- The heightmap (`tools/gen_heightmap.py`) is on hold.
- #257 and the other UI slices wait. #260 and #259 (two menu bugs) are still open.

## Done this session
- The room graph lab, the arc layout, and talk 3 in the #130 file (3 commits).
- Decision 2026-12-11-130-room-graph-grammar.

## Owed by Jess
- Push `explore/130-test-maps`.
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1). The heightmap is on hold.

## Watch
- `run-review/run-review-look` and `move-shop/tr-shop-look` (the portrait shimmer) can fail in a group run and pass alone.
- `move-shop/tr-shop-opens-and-closes` fails when Squirtle can learn none of the random TRs.
- If spotdl fails, tell the agent (the spaCy install upgraded `anyio` to 4.16).
- DECISIONS.md and BALANCE.md are over 60 KB. Jess decides on a move of old entries to the archives.

## Open owner decisions
- #130: see the Open list of the talk file.
- #252: the text of the Cards Taken tooltip.
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- #237: the tooltip text, and the multipliers as numbers or as names.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
