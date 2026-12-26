# Folder structure (repo restructure)

Working list for the repo restructure on the branch `chore/repo-restructure`, 2026-12-26. The list is not a spec. The naming rules are in `naming-rules.md` in this folder.

## Jess

- `docs/` MUST group files by kind at the top level. Inside each kind, `docs/` MUST group files by game area. Example: `docs/specs/combat/`.
- Tests MUST live in a top-level `test/` folder. Tests are the harnesses, the mutation files and the smoke tests.
- The restructure MUST delete retired docs and horde-era docs. It MUST NOT move them to an archive folder. Git keeps their history.
- The DEVLOG archive MUST stay in `docs/` and follow the kebab rule: `docs/devlog-archive.md`. Now the file is `docs/DEVLOG-archive.md` (403 KB).
- A script MUST write `DECISIONS.md` from the front matter of the files in `docs/decisions/`. The index MUST NOT be hand-kept.
- The restructure MUST delete `docs/DECISIONS-archive.md` (157 KB, 103 entries from before 2026-10-28) and `docs/TODO-archive.md` (12 KB).

- The shipped build MUST run from a host (itch.io or a static server). It MUST NOT need to boot from `file://`. The check for a built `dist/` is `vite preview`. #216 closes for this reason.

## Facts

- Now `docs/proposals/` holds 72 `*-harness.js` files and 42 mutation files. It also holds 25 `.md`, 8 `.diff`, 5 `.py` and 3 `.json` files.
- Now `tools/smokes/` holds 398 files.
- A text search for `docs/proposals` and `tools/smokes` found 358 files that name one of the two paths. The search did not read hidden folders such as `.claude/`, and it does not find a path that code builds with `path.join`. Thus the real count can be higher.
- Files outside the two folders that name the paths include `package.json`, `eslint.config.js`, `tools/run-smokes.js`, `tools/mutate-runner.js`, `tools/mutate-compare.js`, `docs/TEST-FIRST.md` and 15 files in `js/`.
- The layout of `js/` waits on the map method for #130.
- Two texts still state the old `file://` rule. `docs/AI Outputs/Issue-130/130 - Room Cards.md` ("ECS rules from Jess") says that the shipped build MUST still boot on `file://`. README line 156 and decision `2026-11-10-hud-on-preact-and-pngs-as-design-basis` give `file://` as the reason for `.js` metadata and for vendored Preact. Both describe the current code.
- The header of `DECISIONS.md` tells the reader to search `docs/DECISIONS-archive.md` by keyword. The delete MUST also delete that line.
- Amazon Quick cannot run node. Thus Jess runs the index script after a session in Quick writes a decision file.
- Each file in `docs/decisions/` has front matter with `title`, `date`, `issues`, `area` and `canonical` (`tools/decision-frontmatter.js`). `DECISIONS.md` (68 KB) holds one hand-kept index line for each file, newest first, plus about 25 older lines that have no file.

## Open

1. The list of kinds. Candidates: `specs/`, `process/`, `ideas/`, `decisions/` and `ai-outputs/`.
2. The list of game areas inside each kind. Candidates: combat, moves, leader-ai, ui, items and progression.
3. The subfolders of `test/`. Candidates: `test/harnesses/`, `test/mutate/` and `test/smokes/`.
4. The list of docs to delete. Jess MUST approve each file by name. Candidates:
   - `docs/HUD-STYLE.md` (retired by #126)
   - `docs/TODO-notes-2026-11.md`
   - `docs/MP-PARKED-NOTES.md`
   - `docs/AI Outputs/Old txt files/` (46 `.txt` files)
5. Docs that are only partly horde era, for example `GDD.md` and `BALANCE.md`: delete the full file, or delete only the horde-era sections.
6. The non-test files in `docs/proposals/` (the `.md`, `.diff`, `.py` and `.json` files).
7. The 89 loose scripts at the top level of `tools/`: keep them loose, or group them by job.
8. About 25 older lines in `DECISIONS.md` have no file in `docs/decisions/`. Options: a new file for each line, or a fixed section that the script does not change.
9. The order of the generated index: newest first only, or also groups by `area` or by issue.
10. The drift check: `tools/check.js` fails when `DECISIONS.md` does not match the front matter, or the check gives only a warning.

## Candidate: the `src/` layout for the ECS branch

Source: Jess's research, 2026-12-26 ("Project Architecture & Migration Specification"). The layout is a candidate, not a rule. It applies only if the room card method wins #130, because only that method brings the ECS rewrite. The stack in the source is Vite, TypeScript, bitECS 0.4, PixiJS, and Preact with `@preact/signals`.

```text
src/
├── core/        game loop, object pools, spatial hash, math, RNG
├── data/        pure JSON and TS configs (enemy stats, wave tables, constants)
├── state/       @preact/signals bridge between the ECS and Preact
├── engine/
│   ├── components/   SoA TypedArray stores and tag objects
│   ├── systems/      movement, collision, AI, spawning, render, uiSync
│   └── world.ts      typed GameWorld
├── ui/
│   ├── components/   buttons, bars, cards
│   └── screens/      MainMenu, InGameHUD, LevelUpModal, PauseMenu
├── utils/       pure helpers
├── App.tsx      root Preact shell
└── main.tsx     entry point
```

Import rules in the source (one way only):

| Folder | Allowed imports | Forbidden imports |
|---|---|---|
| `src/data/` | none | `engine/`, `state/`, `ui/`, `pixi.js`, `bitecs` |
| `src/core/` | `data/` | `engine/`, `state/`, `ui/`, `pixi.js`, `preact` |
| `src/state/` | `data/` | `engine/`, `ui/`, `pixi.js`, `bitecs` |
| `src/engine/components/` | none | `systems/`, `ui/`, `pixi.js`, `preact` |
| `src/engine/systems/` | `components/`, `core/`, `data/`, `state/`, `pixi.js`, `bitecs` | `ui/`, `preact` |
| `src/ui/` | `state/`, `data/`, `preact` | `engine/`, `pixi.js`, `bitecs` |

Other rules in the source:

- A commit MUST NOT hold a pure file move and a logic rewrite together.
- The code SHOULD NOT use barrel files (`index.ts` re-export chains).
- Each edit MUST run `tsc --noEmit`, because Vite does not type-check.

Facts that match the research report (`Repo Structure Research 2026-12-26.md`):

- Git finds a rename at 50% similarity. Thus a separate commit for the move keeps the rename visible.
- The import table follows the Feature-Sliced Design rule: a layer imports only from the layers below it.
- `engine/components/`, `engine/systems/` and `world.ts` match the community bitECS layout.
- Vite serves `public/` as-is, with fixed names.

### Open for the candidate

1. Root files. The source keeps only configs, `CLAUDE.md`, `package.json` and `README.md` at the root. The rituals and `tools/catchup.js` read `CONTEXT.md`, `STATE.md`, `TODO.md`, `DEVLOG.md` and `DECISIONS.md` at the root. `LICENSE`, `CONTRIBUTING.md` and `CREDITS.md` are also at the root. Item 1 of "Open" holds the same question.
2. File names. `App.tsx`, `main.tsx` and the names `MainMenu`, `InGameHUD`, `LevelUpModal`, `PauseMenu` and `uiSync` do not follow the kebab rule in `naming-rules.md`.
3. Two folders have the name `components/`. One holds ECS stores, and one holds Preact pieces. Rule L2 asks for one term for each concept.
4. `src/engine/systems/` can import `pixi.js`. Thus the sim and the render share one folder. `docs/SIM-PRESENT-BOUNDARY.md` and #187 move the presentation out of the sim. Options: keep one `systems/` folder, or split it into a sim part that has no `pixi.js` and a render part.
5. Items that have no folder in the source:
   - `test/` (Jess chose a top-level `test/` folder)
   - `tools/` (592 files)
   - maps and terrain (#130)
   - Leader AI (talk 6 keeps it in its own modules)
   - prefabs (bitECS 0.4 has `addPrefab`)
   - `lang-en.js`
   - save migration
6. `utils/` and `core/` can hold the same kind of helper.
7. bitECS from `github:NateTheGreatt/bitECS` follows the `main` branch. Options: pin a tag or a commit, or follow `main`.
8. Now the repo keeps a vendored copy of Preact in `js/vendor/`. The source loads Preact from npm.
9. `tsconfig.json` is now a `checkJs` test on 2 files. The source makes `tsc --noEmit` a step after each edit. Amazon Quick cannot run `tsc`, so Jess runs it after a session in Quick.
10. The import table is text. ESLint `no-restricted-imports` with a rule set for each folder can make a bad import fail the lint.
11. The commit rule (no move and rewrite in one commit) can apply to this restructure now, or only to the ECS branch.
