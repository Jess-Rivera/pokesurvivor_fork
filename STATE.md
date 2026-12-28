# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-28, #130 talk 13 (Claude Code, home). Branch: feature/130-maps.

## START HERE
Talk 13 of #130 started Sabrina and stopped for a break. Read `130-sabrina-deck.md` first, then `130-card-design.md` (both in `docs/issue-files/issue-130/`).
Continue with the "Open" list of `130-sabrina-deck.md`: the locked Pokemon, the diagonal cells and the target of a warp. Then design the size and the heights of the board, the deck and the Unique TM card. Blaine and Giovanni follow.
Jess usually writes the first version of a card, and the agent checks its literal text and its numbers.
Her map has almost no level gain (43 to 43), and her Class card does not change the fight on loop 1. Thus the map and the deck MUST make her a threat.

## Done this session
- The Class card of Sabrina has face-up decks and hands, and a save at 1 HP. The bury line and the locked Pokemon are drafts.
- Her map uses warps, and a side cannot place a room next to another room.

## Owed by Jess
- An issue for the terminology of room cards.

## Watch
- `git rm` is on the list of commands that only Jess runs.
- Put each `git commit` in its own Bash call. The STE commit hook can read the rest of a long script as the message.
- `G.DB.commit` takes no argument now. 30 calls in `js/` still pass `true` or `'run'`, and the argument does nothing.
- `run-review/run-review-look`, `move-shop/tr-shop-look` and `level-up/library-screen` can fail in a group run and pass alone.

## Open owner decisions
- #262: give old decisions the new areas `world` and `progression` or not (Jess: this can wait).
- #130: the "Open" lists in `130-card-design.md`, `130-cell-bonuses.md`, `130-board-and-gym-call.md`, `130-levels-and-xp.md`, the six `130-<leader>-deck.md` files and `130-room-cards.md`. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md and decision 2026-12-02-213-the-retune-test.
