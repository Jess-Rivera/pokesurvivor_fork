# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-19, room content for #130 (Quick, work). Branch: explore/130-test-maps.

## START HERE
Maps are the work now (#130). Jess sketches the map rules in his own tool, outside this repo (decision 2026-12-19-130-drop-graph-grammar: the repo does not cite it).
1. Next: the open room content items in "Open owner decisions". Then the agent writes the room content ruling file, after Jess says OK to the draft in the chat of 2026-12-19.
2. The method for `generate` in `tools/map-graph.js` is still open. Methods A, C and D are in talk 3, "The chain generator does not scale". The G rules G1 to G14 stay.
3. Two ideas from the morning chat of 2026-12-19 are in no file yet: plain ordered steps (spine, bypasses, wrong turns, loop backs, shortcut), and hand graphs for each gym.
- Talks 1 to 3 and the main Open list: `130 - Game Direction and Maps.md`. The scrapped grammar: `130 - Scrapped Ideas.md`.
- The heightmap (`tools/gen_heightmap.py`) is on hold. #257 and the other UI slices wait. #260 and #259 are still open.

## Done this session
- Jess set the room content model for #130 in chat. The ruling file waits for his OK:
  - Each room starts as a wild Pokemon encounter, except Start and Goal. The story gives each route (A and B) a role table: encounter, obstacle, puzzle, gate and boss.
  - Each role then rolls its own kind table, which the story does not change. A room can hold more than one role. No Gym Leader or Legendary in the boss kinds.
  - Difficulty changes the counts and the tiers.
- No other file in this repo changed. DEVLOG.md rotated.

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- `run-review/run-review-look` and `move-shop/tr-shop-look` (the portrait shimmer) can fail in a group run and pass alone.
- `move-shop/tr-shop-opens-and-closes` fails when Squirtle can learn none of the random TRs.
- If spotdl fails, tell the agent (the spaCy install upgraded `anyio` to 4.16).
- DECISIONS.md and BALANCE.md are over 60 KB. Jess decides on a move of old entries to the archives.

## Open owner decisions
- #130 room content: the rooms off the two routes, and the rule for a second role in a room. Also the puzzle groups, the meaning of Uber-Elite, the count and tier rules, and the story specials.
- #130: the Open list of talk 3.
- #252: the text of the Cards Taken tooltip.
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- #237: the tooltip text, and the multipliers as numbers or as names.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
