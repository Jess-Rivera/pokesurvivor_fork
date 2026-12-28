# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-28, #130 talk 15 (Claude Code, home). Branch: feature/130-maps.

## START HERE
Talk 15 of #130 made the starting collection of the player (`130-player-deck.md`). Each of the 8 leaders has a map, a Class card and a deck. Read `130-card-design.md` first (in `docs/issue-files/issue-130/`).
Continue with the difficulty ratings and the signature tags of the leader cards, in one pass through the decks. A pool for the centers of leader rooms is also open. Then set the energy costs and the Patience of each leader. Energy replaced points in talk 15. The number of wild Pokemon in a room is also open, and it sets the strength of many cards.
Jess usually writes the first version of a card, and the agent checks its literal text and its numbers.

## Done this session
- The player starts with 45 cards: a baseline of 30, 12 theme cards and 3 region cards. The collection is permanent.
- The deck of Blaine has 40 cards. It fills rooms with lava, asks trivia and gives rooms Respawn.
- Laboratory is a Unique room card, the first one of a leader. It changes one type into another type in one cell.
- Giovanni has a 6 x 6 board and a deck of 40 cards. Each kill on his map gives him stacks of damage (Silver Tipped).
- Brock is the wall and the caretaker. His new deck of 40 cards uses the shared base and three custom rooms.

## Owed by Jess
- An issue for the terminology of room cards.

## Watch
- `git rm` is on the list of commands that only Jess runs.
- Put each `git commit` in its own Bash call. The STE commit hook can read the rest of a long script as the message.
- `G.DB.commit` takes no argument now. 30 calls in `js/` still pass `true` or `'run'`, and the argument does nothing.
- `run-review/run-review-look`, `move-shop/tr-shop-look` and `level-up/library-screen` can fail in a group run and pass alone.

## Open owner decisions
- #262: give old decisions the new areas `world` and `progression` or not (Jess: this can wait).
- #130: the "Open" lists in `130-card-design.md`, `130-cell-bonuses.md`, `130-board-and-gym-call.md`, `130-levels-and-xp.md`, the eight `130-<leader>-deck.md` files, `130-player-deck.md` and `130-room-cards.md`. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md and decision 2026-12-02-213-the-retune-test.
