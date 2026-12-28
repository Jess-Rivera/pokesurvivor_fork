# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-27, #130 talk 11 (Claude Code, home). Branch: feature/130-maps.

## START HERE
Talk 11 of #130 completed the first pass of the card stage and the card pools, and the first deck of Brock. Read these files in `docs/issue-files/issue-130/`: `130-card-design.md`, `130-brock-deck.md` and `130-levels-and-xp.md`. They win over the older #130 files.
The next step is the Class card of Brock. The candidates are Rocky Road and Sturdy.

## Done this session
- The two sides take turns with a hand of 5. A map has 3 card stages at most. Points are the only cost.
- Five rarities, with a pool for each rarity of room card. Response cards are rare or higher, and all Class cards are Unique.
- The leaders target their levels from the source game. A run has one loop and then ends.
- Two proposals of the agent have no ruling yet: a slice with one fight room, and a pause of new work on the current game.

## Owed by Jess
- An issue for the terminology of room cards.

## Watch
- `git rm` is on the list of commands that only Jess runs.
- Put each `git commit` in its own Bash call. The STE commit hook can read the rest of a long script as the message.
- `G.DB.commit` takes no argument now. 30 calls in `js/` still pass `true` or `'run'`, and the argument does nothing.
- `run-review/run-review-look`, `move-shop/tr-shop-look` and `level-up/library-screen` can fail in a group run and pass alone.

## Open owner decisions
- #262: give old decisions the new areas `world` and `progression` or not (Jess: this can wait).
- #130: the "Open" lists in `130-card-design.md`, `130-cell-bonuses.md`, `130-board-and-gym-call.md`, `130-levels-and-xp.md`, `130-brock-deck.md` and `130-room-cards.md`. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md and decision 2026-12-02-213-the-retune-test.
