# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-27, #130 talk 10 (Claude Code, home). Branch: feature/130-maps.

## START HERE
Talk 10 of #130 started the card design again from zero. Read `docs/issue-files/issue-130/130-card-design.md` first. It wins over `130-board-and-gym-call.md` and `130-room-cards.md` about cards and the card stage.
The next step is its "Open" list. The first items are the time when the timer burns, the threshold of the gauge, and the size of the hand. Then the uncommon and rare cards follow. The height weights of each leader come later.

## Done this session
- Points: leader cards cost negative points. The steady rise matches the levels that a player gets in one card stage cycle. The design covers loop 1 first.
- Cell bonuses: first lists in `130-cell-bonuses.md`. Jess wants more entries.
- Cards: four types, Class cards, and a timer that feeds the gauge of the card stage.
- CLAUDE.md: Jess decides when the agent writes. In a talk, the agent records everything in one pass at the end.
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
- #130: the "Open" lists in `130-card-design.md`, `130-cell-bonuses.md`, `130-board-and-gym-call.md` and `130-room-cards.md`. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md and decision 2026-12-02-213-the-retune-test.
