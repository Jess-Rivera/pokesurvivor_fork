# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-27, the `docs/issue-files/` rename for #262 (Claude Code, home). Branch: chore/262-repo-restructure.

## START HERE
#262 (repo restructure) comes before the #130 map method. The rules and the "Progress" list are in `docs/issue-files/issue-262/folder-structure.md`. The names follow `naming-rules.md` in the same folder. Do these steps in order:
1. Done 2026-12-27: `docs/issue-files/` replaces the old issue folder, with kebab names. A plan check report is now `<plan>-check.md`.
2. Done 2026-12-27: GDD, GLOSSARY and BALANCE are split into `docs/specs/`. The indexes are `glossary.md` and `balance.md`. If the 3 root files still exist, Jess deletes them with `git rm`.
3. Write the script that generates `DECISIONS.md`. Add `world` and `progression` to `AREAS` in `tools/decision-frontmatter.js` and to the board labels.
4. In `tools/`, give kebab names to the JS files that use snake_case, and to `Move Review.cmd`.
5. Close the slice: correct the old paths in #111, #29 and #38, run the end-goal test of #262, then give Jess the merge commands.

## Done this session
- The retired docs, old plans, proposals, log archives and the dashboard tool are gone. Git keeps the tracked files.
- 33 docs moved to `docs/specs/`, `docs/process/`, `docs/ideas/` and `docs/reference/`. The live docs, the code and the decision files name the new paths.

## Owed by Jess
- A solo run from `dev.html` on an existing save (feel test of cloud steps 3 to 6).
- The new text under "Forgot your password?" on the login screen: "A forgotten password cannot be recovered. Create a new account instead." The old text named Google.
- An issue for the terminology of room cards.

## Watch
- Put each `git commit` in its own Bash call. The STE commit hook can read the rest of a long script as the message.
- `G.DB.commit` takes no argument now. 30 calls in `js/` still pass `true` or `'run'`, and the argument does nothing.
- `run-review/run-review-look`, `move-shop/tr-shop-look` and `level-up/library-screen` can fail in a group run and pass alone.

## Open owner decisions
- #130: the map method. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md and decision 2026-12-02-213-the-retune-test.
