---
title: "#262 repo restructure: kebab names, docs by kind and area, a generated DECISIONS index, a self-contained UI library (Jess)"
date: 2026-12-26
issues: [262]
area: docs
canonical: "docs/AI Outputs/Repo-Structure/folder-structure.md and naming-rules.md"
---
# 2026-12-26: #262 repo restructure rules (Jess)

- Folders and files MUST use lowercase kebab-case. The 11 main root files keep ALL CAPS, with hyphens. Python files use snake_case. Vendored files keep their upstream names (`[Approved]`).
- `docs/` MUST group files by kind: `specs/`, `process/`, `decisions/`, `ideas/`, `reference/`. `specs/` and `ideas/` MUST also group by area: `ui`, `gyms`, `moves`, `items`, `enemies`, `engine`, `world`, `progression` (`[Approved]`).
- A script MUST write `DECISIONS.md` from the front matter, grouped by area. The drift check gives a warning only (`[Approved]`).
- The UI library MUST be the self-contained UI source. A library page MUST NOT read a doc (`[Approved]`).
- On `chore/262-repo-restructure`, a move MUST have a `git mv` commit, then a path-fix commit. A commit MAY fail `node tools/check.js`, and the check MUST pass before the merge to `main` (`[Approved]`).
- End-to-end and multi-file tests go in `test/`. A unit test sits next to its file as `name.test.js` (`[Approved]`).
- The full list of deletes and moves is in the canonical files.

Canonical: `docs/AI Outputs/Repo-Structure/folder-structure.md` and `naming-rules.md` (after the move: `docs/issue-files/issue-262/`).
