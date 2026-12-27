# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-27, the data folder move and the cloud code removal for #262 (Claude Code, home). Branch: chore/262-repo-restructure.

## START HERE
#262 (repo restructure) comes before the #130 map method. The build of both plans in `docs/AI Outputs/Issue-262/` is complete.
1. Next: the other moves of `docs/AI Outputs/Repo-Structure/folder-structure.md`. Each move has two commits: the `git mv` commit, then the path-fix commit.
2. After #262 merges: the #130 map method.

## Done this session
- The move data is in `tools/move-data/`. `js/data/moves-generated.js` changed only in its header path.
- The online screens, the cloud half of `js/core/db.js`, `js/net/`, the Firebase config and the cloud docs are gone. The git tag `cloud-phase-reference` holds them.
- The Friends and Leaderboard rows keep their toast. It is in `menu.js` now (`onlineRowNotice`).

## Owed by Jess
- `git push`.
- A solo run from `dev.html` on an existing save (feel test of cloud steps 3 to 6).
- The new text under "Forgot your password?" on the login screen: "A forgotten password cannot be recovered. Create a new account instead." The old text named Google.
- `docs/move_rework_holding/api_learnset_dataset.json` (41 MB, on the home computer only): delete it or keep it. Git cannot restore it.
- An issue for the terminology of room cards.

## Watch
- `G.DB.commit` takes no argument now. 30 calls in `js/` still pass `true` or `'run'`, and the argument does nothing.
- Three files in `docs/decisions/` still name `docs/move_rework_holding/`. The end-goal test of #262 permits this.
- `colours-pages.js` line 5 and lines 276 to 279 still name the generator. Jess said to leave them.
- `run-review/run-review-look`, `move-shop/tr-shop-look` and `level-up/library-screen` can fail in a group run and pass alone.
- DECISIONS.md (69 KB) and BALANCE.md (65 KB): #262 generates the index and splits BALANCE.

## Open owner decisions
- #130: the map method. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md and decision 2026-12-02-213-the-retune-test.
