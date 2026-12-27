# Folder structure audit, 2026-12-05

Read-only survey of the tracked tree (git ls-files) plus ignored clutter. Nothing was moved. Bulk folders (assets/,
pokeapi-master/, node_modules/) were counted, not opened.

## The shape today

```mermaid
flowchart TD
  root["repo root: 17 Markdown docs, 2 HTML entry pages, cloud config, tool configs"]
  root --> js["js/ (222 files): core, data, entities, systems, ui (+ui/lib), world, net, vendor"]
  root --> docs["docs/ (808): 39 loose files, decisions/ 333, proposals/ 156, issue files ~190"]
  root --> tools["tools/ (601): 82 loose scripts, smokes/ 370, out/ 77, library/ 67"]
  root --> odd["one-offs (removed 2026-12-05 except out/telemetry/)"]
  root --> cloud["cloud phase (deferred): functions/, cloudflare/, firebase*.json, firestore.*, database.rules.json"]
  docs --> harness["proposals/: 72 *-harness.js and ~40 *-mutate.js test files"]
```

`js/` is in good shape: clear folders, kebab-case file names throughout `js/ui/`. Most of the findings are in `docs/`,
`tools/` and the root.

## Findings

| # | Where | What | Size | Suggested fix |
|---|---|---|---|---|
| 1 | `tools/out/` | 77 generated heightmap files (.npy, .png) are tracked, last touched 2026-10-20 by `gen_heightmap.py` | 80 MB in the working tree | Untrack it and add `tools/out/` to .gitignore (it only ignores `*-mutate.json` there today). The history keeps the size anyway, so this only stops it growing. |
| 2 | `docs/proposals/` | Runnable tests (72 harnesses, ~40 mutate files) live in a docs folder, beside actual proposals (25 .md) and scratch (.py, .diff, .json) | 156 files | Move the harnesses and mutate files to `tools/harnesses/` (beside `tools/smokes/`), leaving `docs/proposals/` for prose. Big rename: CLAUDE.md, TEST-FIRST.md, harness-runner, check.js, run-smokes, mutate-runner and ~10 tools scripts name the path. |
| 3 | `tools/` loose files | 82 scripts at the top level in three languages (42 js, 32 py) and three naming styles (57 snake_case, 17 kebab-case, 8 single word) | 82 files | Pick one style for new files (js/ui already uses kebab-case). Optionally group by job: `tools/art/` (tileset, sprite, icon Python), `tools/moves/` (move_import, move_report, move_parity...), `tools/test/` (run-smokes, mutate-*, check). |
| 4 | Root Markdown | 17 docs at the root; specs (BALANCE, BOSS-REWORK, GDD, GLOSSARY, FEATURES_GRAB, ONBOARDING) sit beside the handoff files, while other specs (COMBAT-RULES, MOVE-INTENT, LEADER-AI) are in `docs/` | 17 files | Root keeps the files GitHub or the rituals expect: README, LICENSE*, CONTRIBUTING, CREDITS, CLAUDE, CONTEXT, STATE, TODO, DEVLOG, DECISIONS. Specs move to `docs/`. Many docs and hooks link these paths, so it's a sweep. |
| 5 | `docs/` file names | Mixed styles: UPPER-KEBAB (most), spaced Title Case ("Director AI Proposal.md", "Economy Balance Ideas.md"), lower-kebab (stat-model-design-notes.md, survivor-like-design-reference.md) | ~6 off-style files | Rename the odd ones to UPPER-KEBAB like the rest. |
| 6 | `docs/` folder names | Spaces in names: the issue folder, "current feature planning", "pokemon things to add", "Old txt files"; underscores in move_rework_holding; kebab in branch-rules, rust-ideas | 6 folders | Spaces are the main pain (every shell command needs quotes). Rename to kebab-case, or at least stop adding new spaced names. the issue folder is named in CLAUDE.md. |
| 7 | Root one-offs | **Done 2026-12-05 (Jess):** `ohmyposh transfer/`, `landing-skills/`, `quick skills/` and `art_test_mockups/` removed; skill headers now cite upstream mattpocock/skills. `out/telemetry/` stays, since decision 2026-11-30-166-telemetry-rulings puts committed traces there. | 4 folders | Dead ignore lines for the removed folders remain in .prettierignore and eslint.config.js, harmless. |
| 8 | Retired or stale docs in `docs/` | HUD-STYLE.md (called retired in #126), TODO-notes-2026-11.md, `Old txt files/` in the issue folder (46 .txt), MP-PARKED-NOTES.md | ~50 files | Move retired ones to an `docs/archive/` folder so the active list is short. Archives stay search-only per CONTEXT.md. |
| 9 | `_delete_/` | **Done 2026-12-05:** the empty folder is deleted. Its ignore entries (ignore files, eslint, check.js, style-guard hook, three agents, CLAUDE.md) stay, harmless. | 0 files | None. |
| 10 | Ignored local clutter | **Done 2026-12-05:** `.aider.*`, `.ruff_cache/` and `debug-storybook.log` deleted locally. | local only | None. |
| 11 | `.gitignore` | Spanish comments (Vídeos, Cachés, Sistema, Contactos privados) | a few lines | English per the "Spanish goes as we touch it" rule, whenever the file is next touched. |
| 12 | Cloud files at the root | firebase.json, .firebaserc, firestore.*, database.rules.json, functions/, cloudflare/ | 8 items | Leave as is while local-first. Only noted because they make the root look busier than the local game needs. |

## What I would not change
- `js/` layout and names.
- `docs/decisions/` (one file per ruling, dated names, consistent).
- `tools/smokes/` (grouped by screen already).
- The `Issue-N` convention of the issue folder itself (consistent, only the folder name has a space).

## Questions for you
1. Which findings do you want acted on? Items 7, 9 and 10 are done; 1, 5, 8 and 11 are small; 2, 3, 4 and 6 are big path sweeps that touch CLAUDE.md, hooks and agents.
2. For the big sweeps: one slice with an issue (and a branch), or one issue per sweep?
3. Naming standard to write down: kebab-case for code and tools files, UPPER-KEBAB for docs, no spaces in folder names? Or something else?
