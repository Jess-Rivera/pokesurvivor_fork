# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-27, #130 talk 9 (Claude Code, home). Branch: feature/130-maps.

## START HERE
Talk 9 of #130 settled the rules of the cell bonuses and corrected the placement rule. Read `docs/issue-files/issue-130/130-board-and-gym-call.md`. It wins over `130-room-cards.md`.
The next step is the points talk. The agent asked 4 questions, and Jess did not answer yet. They are the first items about points and board growth in the "Open" list of that file. Then three brainstorms follow: the cell bonus list, the height weights of each leader, and the real cards.

## Done this session
- A room card goes next to any room that connects to Start. A card that has the `island` tag goes on any empty cell.
- Cell bonuses: two halves that roll independently, `onPlace` or `onClear`, one time only, 3 steps or more from Start.
- Start is random. The height map is random noise that has weights for each leader. The last empty cell becomes the Gym.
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
- #130: the "Open" lists in `130-board-and-gym-call.md` and `130-room-cards.md`. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md and decision 2026-12-02-213-the-retune-test.
