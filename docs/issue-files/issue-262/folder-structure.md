# Folder structure (repo restructure)

Working list for the repo restructure on the branch `chore/repo-restructure`, 2026-12-26. The list is not a spec. The naming rules are in `naming-rules.md` in this folder.

## Progress (2026-12-27)

| Part | Status |
|---|---|
| Cloud code, cloud docs and move data | Done |
| Deletes of docs, folders, archives, proposals and the dashboard tool | Done |
| Doc moves to `specs/`, `process/`, `ideas/` and `reference/` | Done |
| The old issue folder to `docs/issue-files/` | Done |
| Splits of GDD, GLOSSARY and BALANCE, and their horde-era deletes | Done |
| Generated `DECISIONS.md`, its drift warning and the two new area words | Done |
| Kebab names in `tools/` | Done |

The "Facts" and "Open" sections below describe the repo before these steps.

## Jess

- `docs/` MUST group files by kind at the top level. Inside each kind, `docs/` MUST group files by game area. Example: `docs/specs/combat/`.
- End-to-end tests and tests that use more than one file MUST live in a top-level `test/` folder.
- A unit test (a test of one file only) MUST sit next to its file, with the same name and the suffix `.test.js` (`.test.ts` after the move to TypeScript). Example: `move-effects.test.js`.
- The restructure MUST NOT move the current tests. The 72 harnesses, the 42 mutation files and the 398 smoke files stay in `docs/proposals/` and `tools/smokes/`. The `test/` folder starts on the ECS branch, with fewer tests than now.
- The restructure MUST delete retired docs and horde-era docs. It MUST NOT move them to an archive folder. Git keeps their history.
- The DEVLOG archive MUST stay in `docs/` and follow the kebab rule: `docs/devlog-archive.md`. Now the file is `docs/DEVLOG-archive.md` (403 KB).
- A script MUST write `DECISIONS.md` from the front matter of the files in `docs/decisions/`. The index MUST NOT be hand-kept.
- The restructure MUST delete `docs/DECISIONS-archive.md` (157 KB, 103 entries from before 2026-10-28) and `docs/TODO-archive.md` (12 KB).

- The shipped build MUST run from a host (itch.io or a static server). It MUST NOT need to boot from `file://`. The check for a built `dist/` is `vite preview`. #216 closes for this reason.

- A move MUST have two commits. The first commit MUST hold only the `git mv` changes. The second commit MUST hold only the path fixes. Thus git sees each moved file as a 100% rename.
- On the branch `chore/repo-restructure`, a commit MAY fail `node tools/check.js`. This exception to CLAUDE.md "Git and GitHub" applies only to that branch. `node tools/check.js` MUST pass before the merge to `main`.

- The kinds in `docs/` MUST be `specs/`, `process/`, `decisions/`, `ideas/` and `reference/`.
- The old issue folder MUST change its name to `docs/issue-files/`.
- The restructure MUST delete `docs/branch-rules/`, `docs/current feature planning/`, `docs/move_rework_holding/`, `docs/pokemon things to add/` and `docs/rust-ideas/`. Item 4 of "Open" holds the blocker for `docs/move_rework_holding/`.
- The restructure MUST delete the cloud-phase docs, notes and config files. A git tag on the last commit before the delete MUST keep a named reference point.

- `combat-architecture.md` MUST move to `docs/specs/` before the delete of `docs/current feature planning/`. CLAUDE.md "Where current rules live" and the 4 tools that name the old folder MUST get the new path.
- The cloud-phase game code MUST go on this branch: `js/net/` (5 files) and `js/core/firebase-config.js`. The removal changes the game. Thus it MUST follow the CLAUDE.md plan rule: a prose plan, then Jess's OK, then the build.

- The restructure MUST delete `docs/HUD-STYLE.md`, `docs/TODO-notes-2026-11.md`, `docs/MP-PARKED-NOTES.md` and the folder `Old txt files/` in the old issue folder (46 files). Item 2 of "Open" holds the blockers for `docs/HUD-STYLE.md`.

- The UI library (`tools/library.html`, `tools/library/` and `js/ui/lib/`) MUST be the self-contained UI source. A library page MUST NOT read a doc. A doc that repeats library data is a copy, and the library wins.
- The restructure MUST delete `tools/type_colors.js` and its line in `tools/check.js` (line 164). `js/ui/lib/tokens/tokens.js` holds the 18 type colors. The comments in `js/core/util.js` (line 83) and `tokens.js` (line 260) that name the tool MUST change in the path-fix commit.

- The board MUST NOT change. `tools/library/doc-colours.js` MUST hold the `docs/UI-PALETTES.md` colors that the Reference Not in Game tab reads, as a hand-kept file. Then the restructure MUST delete `tools/library_doc_colours.js`, `docs/UI-PALETTES.md` (all 8 sections) and `docs/HUD-STYLE.md`.
- The `source` text of the canon swatches (`PALETTES_DOC` in `tools/library/colours-canon.js`) MUST stay. After the delete, it names a file that does not exist.
- The 38 `canonical:` fields that name `docs/HUD-STYLE.md` MUST point at the library: `tools/library.html`, or the `js/ui/lib/tokens/tokens.js` entry that holds the rule.
- The UI library is the only UI source. A HUD-STYLE rule that the library does not hold MUST go with the file. The agent MUST NOT map the sections of the file against the library (D1).
- The Psychic rim item MUST become a note at the Psychic entry in `js/ui/lib/tokens/tokens.js`. The note says that Psychic's rim `#EF4179` and the bond pink `#ff8ad8` read close at 2x, and that Jess judges the pair in the feel test (D2).
- The 3 other `[Open]` items of `docs/HUD-STYLE.md` (lines 456, 737 and 830) MUST go with the file. They MUST NOT move to the library (D3).
- The path-fix commit MUST delete the HUD-STYLE reference from each comment that names the file: 27 files in `js/` and `css/`, and 26 files in `tools/` and `tools/smokes/`. The comment MUST NOT get a new pointer (D4).

- Only `docs/specs/` and `docs/ideas/` MUST have area subfolders. `docs/process/`, `docs/decisions/` and `docs/reference/` MUST stay flat.
- The area words MUST be the board words plus two new words: `ui`, `gyms`, `moves`, `items`, `enemies`, `engine`, `world` and `progression`. The folders, `AREAS` in `tools/decision-frontmatter.js` and the `area:` labels on the board MUST use the same list.
- `docs` stays an area word for decision files and board labels only. It MUST NOT be a folder name, because the `process/` kind holds those docs.
- `GDD.md`, `GLOSSARY.md` and `BALANCE.md` MUST split into the area folders of `docs/specs/`.

- The restructure MUST delete the 28 older lines at the end of `DECISIONS.md` (lines 372 to 399) and their header "Archived entries (heading only)". The lines have no file in `docs/decisions/`. Git keeps their full text in `docs/DECISIONS-archive.md`.

- The restructure MUST delete the non-test files in `docs/proposals/`: 25 `.md`, 8 `.diff`, 5 `.py`, 3 `.json` and `leader-dps-report.js`. The harnesses and the mutation files stay.
- The generated `DECISIONS.md` MUST group the lines by area, newest first inside each area.
- The drift check in `tools/check.js` MUST give a warning only. It MUST NOT fail the check.

- `GLOSSARY.md` MUST split into one `glossary.md` in each area folder of `docs/specs/`. A short `docs/specs/glossary.md` MUST list the area files. Rule L2, CLAUDE.md "Where current rules live" and the ste-writing skill MUST point at that index.
- The restructure MUST delete GDD sections 1 (Concept), 2 (Screen flow) and 10 (Technical). A new overview waits for the map method of #130.
- The restructure MUST delete these horde-era sections:
  - GDD: 4 World and 5 Enemies.
  - BALANCE: Run opening, Enemies, Overworld Elites, Gym gate escalation, Enemy HP, Gyms, XP curve / run pacing, and the 4 dated fix/attack-calc sections.
  - The other GDD and BALANCE sections MUST move to their area folders in `docs/specs/`.
- The 89 loose scripts in `tools/` MUST stay loose on this branch. Only the kebab renames apply (24 snake_case JS files and `Move Review.cmd`). The ECS branch groups the scripts that remain after the move to Vite.
- `Agent Workflow/` in the old issue folder MUST move to `docs/process/`.
- `Repo-Structure/` in the old issue folder MUST move to `docs/issue-files/issue-N/`, where N is the number of the restructure issue.
- The restructure MUST delete `Refactor-F-series/` in the old issue folder.
- The restructure MUST delete `Dashboard.md` in the old issue folder, `tools/dashboard.js` and `tools/dashboard-page/`. `tools/check.js` calls `build()` in `tools/dashboard.js`, so that step MUST go from `tools/check.js`. The `tools/dashboard-page/*.js` block in `eslint.config.js` MUST go too.

- `Gym Leader AI/` in the old issue folder (19 `.txt` files) MUST stay in `docs/issue-files/` under the topic folder name `gym-leader-ai/`.
- `Shape Maps/` in the old issue folder (3 HTML maps) MUST move to `docs/reference/`.

## Facts

- Now `docs/proposals/` holds 72 `*-harness.js` files and 42 mutation files. It also holds 25 `.md`, 8 `.diff`, 5 `.py` and 3 `.json` files.
- Now `tools/smokes/` holds 398 files.
- A text search for `docs/proposals` and `tools/smokes` found 358 files that name one of the two paths. The search did not read hidden folders such as `.claude/`, and it does not find a path that code builds with `path.join`. Thus the real count can be higher.
- Files outside the two folders that name the paths include `package.json`, `eslint.config.js`, `tools/run-smokes.js`, `tools/mutate-runner.js`, `tools/mutate-compare.js`, `docs/TEST-FIRST.md` and 15 files in `js/`.
- The layout of `js/` waits on the map method for #130.
- `tools/telemetry-dashboard.js` is a different tool. The dashboard delete MUST NOT touch it.
- After the deletes, BALANCE keeps about 30 KB of sections. These sections cover systems that stay:
  - Moves, Status, Flinch, Stat stages and Dodge
  - Upgrades, Per-copy upgrades, Friendship and Drops
  - Leader AI, player HP, IVs, EVs and Speed
  - Catch odds and Lost Pokemon
- No harness reads the 3 trace files or the 5 `.py` files in `docs/proposals/`. `leader-ai-harness.js` (line 195) calls the 2 leader traces history. `move-sim-harness.js` holds its golden numbers in its own code, and line 8 only names `move-sim-golden.py` as their origin. `leader-dps-report.js` is a report that `tools/check.js` does not run. Those comments MUST change in the path-fix commit.
- One of the 28 lines, "Region-select scope + sparse-band fallback (DESIGNED, not built)" (2026-10-17), overlaps #130. After the delete, its text is only in git. The command `git log --all -- docs/DECISIONS-archive.md` finds the last commit that holds the file.
- Decision `2026-11-18-155-unified-palette` keeps three tabs on the Colours page: Unified, Fold Map and Reference Not in Game. It retired the "Style docs" tab.
- `tools/library_doc_colours.js` reads `docs/HUD-STYLE.md` and `docs/UI-PALETTES.md` and writes `tools/library/doc-colours.js`. `tools/library/index.html` loads that file. Only the Reference Not in Game tab uses it, and the tab reads only the `UI-PALETTES.md` entries. `tools/check.js` does not run the tool. Only a comment names it.
- Now `tools/library/doc-colours.js` is a hand-kept file (2026-12-26). It holds the 200 `UI-PALETTES.md` entries. The 128 `HUD-STYLE.md` entries had no reader, and the file does not hold them. The tab code filters on the `doc` field, so each entry keeps `"doc": "UI-PALETTES.md"`.
- `tools/check.js` finds harnesses with a walk of `docs/` for `harness*.js`. A colocated `*.test.js` file in `js/` does not run until `tools/check.js` also walks `js/` for `*.test.js`.
- `tools/build.js` bundles only the scripts that `dev.html` lists. Vite bundles only the files that the game imports. Thus a `*.test.js` file does not go into the shipped build.
- On the TypeScript and ECS stack, `tsc` does most of the shape checks and part of the wiring checks. Stryker makes its own mutants and runs the normal tests again. Thus the ECS branch needs no hand-written mutation files.
- Two texts still state the old `file://` rule. `docs/issue-files/issue-130/130-room-cards.md` ("ECS rules from Jess") says that the shipped build MUST still boot on `file://`. README line 156 and decision `2026-11-10-hud-on-preact-and-pngs-as-design-basis` give `file://` as the reason for `.js` metadata and for vendored Preact. Both describe the current code.
- The header of `DECISIONS.md` tells the reader to search `docs/DECISIONS-archive.md` by keyword. The delete MUST also delete that line.
- Amazon Quick cannot run node. Thus Jess runs the index script after a session in Quick writes a decision file.
- Each file in `docs/decisions/` has front matter with `title`, `date`, `issues`, `area` and `canonical` (`tools/decision-frontmatter.js`). `DECISIONS.md` (68 KB) holds one hand-kept index line for each file, newest first, plus about 25 older lines that have no file.

## Open
1. The subfolders of `test/`. The ECS branch decides them.
2. Closed 2026-12-27. The delete of `docs/HUD-STYLE.md` (66 KB) is done. Decision `2026-12-26-262-repo-restructure-rules` supersedes the slice-by-slice retirement in decision `2026-11-30-126-hud-style-retires-slice-by-slice`. Thus the delete needs no new decision file. The old decision has a "Superseded in part" line.
   - `tools/type_colors.js` and its line in `tools/check.js` went in the same commit.
   - 38 files in `docs/decisions/` name `HUD-STYLE.md` in their `canonical:` field. 36 of them date from 2026-11-10 to 2026-11-21, before the retirement. Jess chose the library as the new target.
   - Done 2026-12-27: the D2 note in `tokens.js`, the 38 `canonical:` fields and the D4 comment edits. `docs/UI-PALETTES.md` and `tools/library_doc_colours.js` are deleted.
   - Not changed: the 4 `source` strings in `tokens.js` and the 2 notes in `tools/library/colours-pages.js` that name HUD-STYLE. They are board data, and the board does not change.
3. Other text that names the deleted files. `CONTEXT.md` names `MP-PARKED-NOTES` and the TODO archive as search-only archives. `TODO.md` points to `docs/TODO-notes-2026-11.md`. `ONBOARDING.md` and `docs/UI-PALETTES.md` point to `docs/HUD-STYLE.md`. 30 files name `Old txt files`.
4. `docs/move_rework_holding/` is data, not docs. `js/data/moves.js`, `js/data/moves-generated.js`, `tools/export_moves.js`, `tools/export_learnsets.js` and `tools/kanto_batch1.js` name the folder. The folder also holds `move-intent-scenarios.json`, which the harnesses use. A delete of game data MUST follow the CLAUDE.md plan rule. Options: move the files that code reads (to `js/data/` or `tools/`), then delete the rest.
5. The plan for the cloud code removal. `dev.html` loads all 6 files. `js/core/db.js`, `js/ui/social-ui.js`, `js/ui/mod-ui.js`, `js/ui/ui.js`, `js/systems/gym-arena.js` and `sw.js` also name cloud code. The plan MUST name each call site and the change at each one.
6. Closed 2026-12-26. The board reads no doc now (see "Facts").

## Candidate: the `src/` layout for the ECS branch

Source: Jess's research, 2026-12-26 ("Project Architecture & Migration Specification"). The layout is a candidate, not a rule. On 2026-12-28 Jess selected the stack, the folder `pokehades/`, and separate `sim/` and `render/` folders. Where they differ, `docs/specs/engine/ecs-architecture.md` wins over this section. The stack in the source is Vite, TypeScript, bitECS 0.4, PixiJS, and Preact with `@preact/signals`.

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

1. Root files. The source keeps only configs, `CLAUDE.md`, `package.json` and `README.md` at the root. The rituals and `tools/catchup.js` read `CONTEXT.md`, `STATE.md`, `TODO.md`, `DEVLOG.md` and `DECISIONS.md` at the root. `LICENSE`, `CONTRIBUTING.md` and `CREDITS.md` are also at the root. Item 1 of "Open" in `naming-rules.md` holds the same question.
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