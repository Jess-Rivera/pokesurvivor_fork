# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-27, #262 complete (Claude Code, home). Branch: chore/262-repo-restructure.

## START HERE
#262 (repo restructure) is complete, and its end-goal test passed. Jess merges the branch into `main`. Then #130 is next: Jess picks the map method, and a new branch opens from `main`.

## Done this session
- `docs/issue-files/` replaces the old issue folder. A plan check report is now `<plan>-check.md`.
- GDD, GLOSSARY and BALANCE are split into `docs/specs/`. The indexes are `glossary.md` and `balance.md`.
- `node tools/decisions-index.js` writes `DECISIONS.md`. Run it after each new decision file.
- The JS files in `tools/` have kebab names. The Move Review launcher is `tools/move-review.cmd`.

## Owed by Jess
- A solo run from `dev.html` on an existing save (feel test of cloud steps 3 to 6).
- The new text under "Forgot your password?" on the login screen: "A forgotten password cannot be recovered. Create a new account instead." The old text named Google.
- An issue for the terminology of room cards.

## Watch
- `git rm` is on the list of commands that only Jess runs.
- Put each `git commit` in its own Bash call. The STE commit hook can read the rest of a long script as the message.
- `G.DB.commit` takes no argument now. 30 calls in `js/` still pass `true` or `'run'`, and the argument does nothing.
- `run-review/run-review-look`, `move-shop/tr-shop-look` and `level-up/library-screen` can fail in a group run and pass alone.

## Open owner decisions
- #262: give old decisions the new areas `world` and `progression` or not (Jess: this can wait).
- #130: the map method. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md and decision 2026-12-02-213-the-retune-test.
