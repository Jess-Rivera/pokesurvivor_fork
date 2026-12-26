# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-26, repo restructure talk for #262 (Quick, work). Branch: chore/262-repo-restructure, off main after the merge of explore/130-test-maps.

## START HERE
#262 (repo restructure) comes before the #130 map method. The rules are in two working lists in `docs/AI Outputs/Repo-Structure/`: `naming-rules.md` and `folder-structure.md`.
- Jess settled every naming and folder choice. "Open" in `folder-structure.md` holds 6 items: 1 waits for the ECS branch, 5 are agent work.
- Next: the agent drafts the decision that replaces `2026-11-30-126-hud-style-retires-slice-by-slice`. Then two plans: the cloud code removal, and the data move out of `docs/move_rework_holding/`. Then the moves.
- Each move gets a `git mv` commit, then a path-fix commit. check.js MAY fail on this branch. It MUST pass before the merge.
- After #262 merges: the #130 map method (room cards with an ECS rewrite, or Poisson disc plus height).

## Done this session
- Research report: `Repo Structure Research 2026-12-26.md`. Filed #262. Tag `cloud-phase-reference` made.
- Decisions 2026-12-26-262-repo-restructure-rules and 2026-12-26-216-hosted-build-only (#216 closes).
- `folder-structure.md` holds Jess's `src/` layout as a candidate for the ECS branch.

## Owed by Jess
- The gh commands from the session: #262 to In Progress, close #216, labels `area:world` and `area:progression`.
- Push the tag and the branch.
- File the room card terminology issue (TODO.md), if it is not filed.

## Watch
- `run-review/run-review-look` and `move-shop/tr-shop-look` (the portrait shimmer) can fail in a group run and pass alone.
- `move-shop/tr-shop-opens-and-closes` fails when Squirtle can learn none of the random TRs.
- If spotdl fails, tell the agent (the spaCy install upgraded `anyio` to 4.16).
- DECISIONS.md (69 KB) and BALANCE.md (65 KB): #262 generates the index and splits BALANCE.

## Open owner decisions
- #130: the map method. The Open list of `130 - Room Cards.md`, and the Open list of talk 3.
- #252: the text of the Cards Taken tooltip.
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- #237: the tooltip text, and the multipliers as numbers or as names.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink (moves to the library with #262).
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
