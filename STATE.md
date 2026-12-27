# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-27, steps 1 to 3 of #262 (Claude Code, home). Branch: chore/262-repo-restructure.

## START HERE
#262 (repo restructure) comes before the #130 map method. The rules and the "Progress" list are in `docs/issue-files/issue-262/folder-structure.md`. The names follow `naming-rules.md` in the same folder. Two steps are left:
1. In `tools/`, give kebab names to the JS files that use snake_case, and to `Move Review.cmd`. Use two commits: the `git mv` commit, then the path fixes.
2. Close the slice: correct the old paths in #111, #29 and #38, then run the end-goal test of #262. Its search still finds old names, for example `HUD-STYLE.md`, `js/net/` and `move_rework_holding`. Then give Jess the merge commands.

## Done this session
- `docs/issue-files/` replaces the old issue folder. A plan check report is now `<plan>-check.md`.
- GDD, GLOSSARY and BALANCE are split into `docs/specs/`. The indexes are `glossary.md` and `balance.md`.
- `node tools/decisions-index.js` writes `DECISIONS.md`. Run it after each new decision file.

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
- #262: correct the two old Shop lines in `docs/specs/items/item-rules.md` or not. Give old decisions the new areas `world` and `progression` or not.
- #130: the map method. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md and decision 2026-12-02-213-the-retune-test.
