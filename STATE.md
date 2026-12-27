# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-27, cloud code removal steps 1 and 2 for #262 (Claude Code, home). Branch: chore/262-repo-restructure.

## START HERE
#262 (repo restructure) comes before the #130 map method. Jess approved both plans in `docs/AI Outputs/Issue-262/`. No plan question is open.
1. `262 - Move Data Folder Plan.md`: not started. The guard allows `git mv` now. Make the rename commit first, then the path-fix commit.
2. `262 - Cloud Code Removal Plan.md`: steps 1 and 2 are committed. Next is step 3 (online screens), then 4 (`js/core/db.js` and sign-in), 5 (`js/net/`) and 6 (config, docs, privacy text, `index.html`).
   - `menu.js`, `goals-ui.js` and `settings-ui.js` still read `G.Social`. `needOnline` in `social-ui.js` holds the toast text of the Friends and Leaderboard rows. Keep the toast when that file goes.
   - `gyms-only-harness.js` renders the public profile (`G.ProfileUI`), which step 3 removes.
   - Smoke tests: `login/local-account-keeps-save` and `main-menu/online-rows-toast` MUST pass after each step.
3. Then the other moves of `docs/AI Outputs/Repo-Structure/folder-structure.md`. After #262 merges: the #130 map method.

## Done this session
- `docs/HUD-STYLE.md`, `docs/UI-PALETTES.md` and the 2 tools that read them are deleted. No check compares the 18 type colors now. `tokens.js` is their only source.
- The mission date ids are in `progress.js`. The co-op branches are out of the game code.

## Owed by Jess
- `git push`.
- A solo run from `dev.html` on an existing save (feel test of step 2).
- `api_learnset_dataset.json` (41 MB, on the home computer only): delete it or keep it. Git cannot restore it.
- The room card terminology issue.

## Watch
- `colours-pages.js` line 5 and lines 276 to 279 still name the generator. Jess said to leave them.
- `run-review/run-review-look` and `move-shop/tr-shop-look` can fail in a group run and pass alone.
- DECISIONS.md (69 KB) and BALANCE.md (65 KB): #262 generates the index and splits BALANCE.

## Open owner decisions
- #130: the map method. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
