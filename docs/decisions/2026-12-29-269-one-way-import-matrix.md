---
title: "#269 imports go one way, each folder has a row in a matrix, and a check enforces it (Jess)"
date: 2026-12-29
issues: [269, 268, 262]
area: engine
canonical: "docs/specs/engine/ecs-architecture.md, Folder"
---
# 2026-12-29: #269 the one-way import matrix (Jess)

- Imports go one way only. The matrix comes from the research of Jess (`repo-restructure-human-research.txt`, section 3). An import that the matrix does not list is forbidden, also the import of a type.
- `sim/` is where things happen: it creates, changes and deletes, and it needs no render. `render/` shows the game to an observer. `data/` holds information and definitions.
- `components/` is its own folder and not a part of `data/`, because `ui/` can import `data/` and MUST NOT get the live values.
- Constants of the game go in `data/`. A number that only the drawing uses stays in `render/`.
- Each unit decides its command in the sim, and the same systems move all units. Only the input of the player comes from outside. `main.ts` only connects the folders.
- There is one world at a time. All live state is in `components/` or on the world, and a system file holds none.
- A check, a hook on each edit and a hook on each commit enforce the matrix. Jess unlocks a change to the matrix or to its guard with the words "unlock import rules".
- An exception to a rule of Jess is always its own question.

This replaces the rule of 2026-12-28 that a file in `data/` can import a type from `sim/`. The agent proposed that exception in one line of a plan. The agreement of 2026-12-28 about one-way imports had no decision file.

Canonical: docs/specs/engine/ecs-architecture.md, "Folder".
