# 262: Move data folder plan

Status: approved by Jess, 2026-12-27. Rules: `docs/AI Outputs/Repo-Structure/folder-structure.md`, "Jess" and "Open" item 4.

## Goal

`docs/move_rework_holding/` does not exist. The files that tools and harnesses read are in `tools/move-data/`. The game plays the same, because it reads only `js/data/moves-generated.js`.

The new home is `tools/`, not `js/data/`, because no game file reads this data when the game runs.

## Done when

1. No tool, harness, hook or live doc names `move_rework_holding`.
2. `js/data/moves-generated.js` differs from its old version only in the path in its header comment.
3. `node tools/check.js` passes. It runs the move export, the move import, the learnset export and the move intent harness.
4. The Move Review page opens and lists its batch.

`node tools/check.js` is the end-goal test. It covers the data chain now, so the plan adds no test.

## Files that move (5 items, about 3.1 MB)

| Now | In `tools/move-data/` | Read by |
|---|---|---|
| `move-conversions-described.json` | Same name | Move export, move import, learnset export, Move Review |
| `move-intent-scenarios.json` | Same name | Move intent harness, Move Review, `move_report.js` |
| `api_move_dataset.json` | `api-move-dataset.json` | Move import (`check.js` runs it) |
| `legacy-moves.js` | Same name | `move_parity.js`, `move_report.js` |
| `import-batches/` | Same name | Move import, Move Review, team-cards harness |

## Files that go (12 files, about 1.3 MB)

No tool, harness or game file reads these files. Git keeps them.

- `move-conversions.json`, `move-conversions-partial.json` and `api_learnset_dataset.lean.json`
- `learnset_validation_report.json`
- `Move Conversion Review.html`, `move-compare.html`, `json-table-viewer.html` and `pokemon-viewer.html`
- `move_geometry_table.xlsx` and `move_kind_rules.xlsx`
- `build_move_conversions.py` and `build_learnset_dataset.py`

## The steps

| Step | What changes | Who can build it |
|---|---|---|
| 1. Move commit | `git mv` of the 5 items, and nothing else. | Sonnet agent |
| 2. Path-fix commit | The paths below, then a new run of `tools/export_moves.js`. Delete the 12 files. | Sonnet agent |

Path fixes:

- Tools: `export_moves.js`, `export_learnsets.js`, `move-import-patterns.js`, `move_import.js`, `kanto_batch1.js`, `kanto-batch1-review.html`, `move_parity.js`, `move_report.js`, `move-review-server.js`, `move-review.html` and `dashboard.js`
- Harnesses: `move-intent-harness.js` and `team-cards-harness.js`
- Game files, comments only: `js/data/moves.js` and the generated header of `js/data/moves-generated.js`
- Agent setup: `.claude/hooks/heavy-read-guard.js`, `.claude/agents/doc-drift.md`, `.gitignore` and the skip list in `CLAUDE.md`
- Live docs: `ONBOARDING.md`, `GLOSSARY.md`, `BALANCE.md`, `docs/MOVE-AXIS-SCHEMA.md`, `docs/COMBAT-RULES.md`, `docs/KANTO-BOSS-MOVE-IMPORTS.md` and `docs/AGENT-RULES-REFERENCE.md`

The path fixes skip old plans, archives and `docs/current feature planning/`, because #262 deletes them or keeps them as history.

## Risks

| Risk | Guard |
|---|---|
| The heavy-read hook stops its guard on the 2.7 MB file | The new path goes into the hook in the same commit. |
| The export writes different move data | A comparison of `moves-generated.js` before and after shows only the header line. |

## Not moved

`api_learnset_dataset.json` (41 MB) is on this computer only, because `.gitignore` holds it. Git cannot restore it. The build does not touch it, and its `.gitignore` line stays, until Jess decides.
