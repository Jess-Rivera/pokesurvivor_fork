# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-27, #130 talk 7 and the #263 plan (Claude Code, home). Branch: feature/130-maps.

## START HERE
Jess selected room cards as the map method of #130. The next step is #263, the test page for the card stage. Its plan is `docs/issue-files/issue-263/263-card-stage-test-page-plan.md`. The plan waits for the OK of Jess on its four assumptions. Then build it.
The rules are in `docs/issue-files/issue-130/130-room-cards.md`. Talk 7 is the newest part.

## Done this session
- #262 is merged and closed.
- Talk 7 of #130: locked doors, pure mainline combat, a run over many sessions with three modes, safe rooms, and the first deck sizes.
- Two proposals of the agent have no ruling yet: a slice with one fight room after #263, and a pause of new work on the current game.

## Owed by Jess
- An issue for the terminology of room cards.

## Watch
- `git rm` is on the list of commands that only Jess runs.
- Put each `git commit` in its own Bash call. The STE commit hook can read the rest of a long script as the message.
- `G.DB.commit` takes no argument now. 30 calls in `js/` still pass `true` or `'run'`, and the argument does nothing.
- `run-review/run-review-look`, `move-shop/tr-shop-look` and `level-up/library-screen` can fail in a group run and pass alone.

## Open owner decisions
- #262: give old decisions the new areas `world` and `progression` or not (Jess: this can wait).
- #130: the "Open" lists in `130-room-cards.md`. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md and decision 2026-12-02-213-the-retune-test.
