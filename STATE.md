# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-26, map talk 6 for #130 (Quick, work). Branch: main, after the merge of explore/130-test-maps.

## START HERE
Maps are the work (#130). Two map methods are on the table. Jess picks one, then a new branch opens from main.
1. Room cards: the player and the Gym Leader build a grid map in a card stage after each room. Record: `docs/AI Outputs/Issue-130/130 - Room Cards.md`. This method needs a full ECS rewrite (a Vite dev server, and bitECS as the lean).
2. Poisson disc plus height: a semi-open map of rooms, made before the run. It needs no rewrite.
- The talk 6 rulings stay in the talk file until one method wins. Then a docs/decisions file records them.
- The 2026-12-19 room content ruling file is still owed. Its routes A and B do not exist on a card map.
- #257 and the other UI slices wait. #260 and #259 are still open.

## Done this session
- Talk 6 for #130 settled the card stage, the piles, the gym card, the board and room cards. It also settled respawn, modifier tags, Spawn Level points and the ECS direction.
- explore/130-test-maps merged to main.

## Owed by Jess
- File the room card terminology issue (TODO.md), if it is not filed.
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- `run-review/run-review-look` and `move-shop/tr-shop-look` (the portrait shimmer) can fail in a group run and pass alone.
- `move-shop/tr-shop-opens-and-closes` fails when Squirtle can learn none of the random TRs.
- If spotdl fails, tell the agent (the spaCy install upgraded `anyio` to 4.16).
- DECISIONS.md and BALANCE.md are over 60 KB. Jess decides on a move of old entries to the archives.

## Open owner decisions
- #130: the map method. The Open list of `130 - Room Cards.md`, and the Open list of talk 3.
- #252: the text of the Cards Taken tooltip.
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- #237: the tooltip text, and the multipliers as numbers or as names.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
