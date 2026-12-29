# Glossary index

This glossary names the game's own language so design talk, specs and code use one word per idea. Each area has its own file. Spanish identifiers and folder names are mapped in docs/reference/spanish-code-reference.md.

| File | Holds |
|---|---|
| docs/specs/enemies/glossary.md | Wild enemies and elites |
| docs/specs/engine/glossary.md | The design language of modules and refactors |
| docs/specs/gyms/glossary.md | Gyms, leaders and the leader AI |
| docs/specs/items/glossary.md | Candy, drops, bags and the TR Shop |
| docs/specs/moves/glossary.md | Damage, stats, the move schema and the combat entities |
| docs/specs/progression/glossary.md | Runs, loops, copies, upgrades, friendship and fatigue |
| docs/specs/ui/glossary.md | The UI library pieces and panels |
| docs/specs/world/glossary.md | The map-card system and the rooms |

To find a term, search `docs/specs/**/glossary.md` for `**<term>`.

## How we work

**Slice**:
One separately planned, built and feel-tested step of a feature, with its own harness scenarios.

Rule: docs/process/test-first.md

**Prose plan**:
The no-code plan in chat that Jess approves before any game-code edit.

Rule: CLAUDE.md "Edit boundary and workflow"

**Feel test**:
Jess playing a change in the browser. It is the last check of every change.

Rule: CLAUDE.md "Edit boundary and workflow"

**Requirement tag**:
`[Approved]`, `[Legacy behavior]`, `[Proposed]` or `[Open]`, the status of a spec rule.

Rule: CLAUDE.md "Requirement tags"

**harness / mutation runner**:
An offline test file under docs/proposals/ run by check.js / a script that breaks the code on purpose to prove the harness catches it.

Rule: docs/process/test-first.md

## Keeping this glossary

- A new term goes in the file of its area. A term about how we work goes in this file.
- A glossary, not a spec: each entry says what a thing IS in one or two sentences. The rule lives in the spec named on its `Rule:` line.
- Only this project's terms. General programming terms do not belong.
- English only. Spanish code names go in docs/reference/spanish-code-reference.md.
- An `_Avoid_` line gives the words that must not name the term above it. Each word stays correct in its other
  meanings (decision 2026-12-05-avoid-words-name-only-their-term).
- When a term is resolved in chat, the assistant adds or edits the entry right away and says so in one line. When a word is fuzzy, overloaded, or conflicts with an entry here, or when something said about how a thing works disagrees with the code or spec, the assistant flags it in one line and asks which is right.
- Terms the assistant could not define from the specs: link, tempo, power, enrage. They wait for a grilling session.
