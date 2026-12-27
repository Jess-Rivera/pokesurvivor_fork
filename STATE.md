# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-27, the #263 card stage test (Claude Code, home). Branch: feature/130-maps.

## START HERE
The card stage test (#263) is done. The card stage is short enough: the median was 7.9 s. But Jess never felt a reason to go into a leader room, and the leader was not a threat.
The next step is a design talk for #130: the grid bonuses concept, and better cards. The results are in "Card stage test (#263)" of `docs/issue-files/issue-130/130-room-cards.md`.

## Done this session
- The test page is built: `tools/card-stage.html`, `tools/card-stage.js` and `tools/card-stage-auto.js`.
- Two rulings: decision 2026-12-27-263-card-stage-test-rulings.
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
- #130: the "Open" lists in `130-room-cards.md`. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md and decision 2026-12-02-213-the-retune-test.
