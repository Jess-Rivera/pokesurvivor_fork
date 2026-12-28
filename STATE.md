# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-28, #130 talk 15 (Claude Code, home). Branch: feature/130-maps.

## START HERE
#130 is closed. Its design talks made the map-card system, and Jess wants no prototype first. The rules are in `docs/issue-files/issue-130/`: read `130-card-design.md`, then `130-board-and-gym-call.md`.
Next is the slice opening of #264 (the build). First ask Jess: one spec for all the rules, or the ECS work. Its done-condition is open.

## Done this session
- The player starts with 45 cards, and the collection is permanent (`130-player-deck.md`).
- Energy is the only cost of a card. Cleared rooms give the player energy and take energy from the leader.
- The timer raises the level of the map. Patience compares the energy that the player spent, and it moves only the leader.
- The Gym has a minimum distance from Start, and Move a room can make an island.
- Brock and Misty have a first table of energy, difficulty and signature tags.
- New issues: #264 build, #265 tuning of the leader decks, #266 later regions, #267 terminology.

## Owed by Jess
- The merge of `feature/130-maps` into main.

## Watch
- `git rm` is on the list of commands that only Jess runs.
- Put each `git commit` in its own Bash call. The STE commit hook can read the rest of a long script as the message.
- `G.DB.commit` takes no argument now. 30 calls in `js/` still pass `true` or `'run'`, and the argument does nothing.
- `run-review/run-review-look`, `move-shop/tr-shop-look` and `level-up/library-screen` can fail in a group run and pass alone.

## Open owner decisions
- #262: give old decisions the new areas `world` and `progression` or not (Jess: this can wait).
- #264 and #265: the "Open" lists in `130-card-design.md`, `130-cell-bonuses.md`, `130-board-and-gym-call.md`, `130-levels-and-xp.md`, the eight `130-<leader>-deck.md` files, `130-player-deck.md` and `130-room-cards.md`. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md and decision 2026-12-02-213-the-retune-test.
