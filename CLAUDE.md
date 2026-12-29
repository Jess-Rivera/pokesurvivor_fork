# CLAUDE.md, working rules for AI assistants on this fork

Main session: START WITH CONTEXT.md (session start and end rituals). Subagents: skip the rituals and read only what
your task names. These rules bind every AI tool on this English fork
(Claude Code at home, the PokeSurvivor agent in Amazon Quick). Sections ending "Full text" have their long text in
docs/process/agent-rules-reference.md.

## Two tools, one repo
Jess works in Amazon Quick (work machine; Quick cannot run node or gh, Jess runs them) and Claude Code (home). The
assistants share no memory, so anything that must survive a switch lives in this repo; commit before switching. Quick
sees remote state only through the local checkout (catchup-latest.md from `node tools/catchup.js`, or the pulled tree).

## Subagents
Standing permission: the main session may spawn without asking any project agent in .claude/agents whose `tools:` list
is read-only (no Edit, Write or Bash), harness-runner (runs checks only) and plan-checker (writes only its one
"<plan>-check.md" report). Other agents need Jess to ask.

## Keep docs lean
DECISIONS ~10 lines/entry (one file each in docs/decisions/), DEVLOG ~6 lines/entry, STATE.md under 3 KB. Archive past ~40 KB.

## Two games, one repo
The new game (ECS, #268) lives in `pokehades/`; the old game (js/, css/, dev.html) is frozen: a reference that gets a fix
only if it stops running. `pokehades/` imports nothing from the old game; copy what a slice needs. Structure:
docs/specs/engine/ecs-architecture.md. Decision 2026-12-28-268-pokehades-folder-and-freeze.
In `pokehades/`, write small batches (one idea, a few short files) and stop after each for Jess's review. Chat gets a
short list of changes, not an explanation of the code. Jess reads JS well, adapts existing code, rarely writes new code
from nothing, and has not written TypeScript: comments say why, never what plain JS does. Decision
2026-12-28-269-map-first-in-small-batches.
Imports go one way: the matrix in tools/import-rules.json (decision 2026-12-29-269-one-way-import-matrix). Each batch
summary says, in one line for each new piece of behavior, which folder it is in and why.

## Rulings and exceptions
- An exception to a rule that Jess made is its own question, alone. Never a line in a plan or a summary.
- Text that you write in a spec gets `[Proposed]`, also a new wording of an approved rule, until Jess approves that text.
- Before you say that something was not agreed, search docs/decisions/, the specs and the issue files for it.
- At session end, list each thing that Jess agreed to beside the decision file or the issue that holds it. If one has no file, say so.

## Efficient repository exploration
After startup, search for the task's feature or identifier and open only the matches, their direct callers and the
relevant test. Skip assets/, pokeapi-master/, _delete_/, node_modules/, archives and generated bulk data
(js/data/sprites-meta.js, js/data/pokedex.js, tools/move-data/) unless the task needs them, then read by range.

## Local-first (hard scope boundary)
Local single-player only until Jess switches phase. Deferred: Firebase and cloud saves, the TURN worker, and
multiplayer (co-op, friends, rooms, online leaderboards). Never propose or write those; open a `deferred` issue for any
hook into them. #262 removed their code and docs; the git tag `cloud-phase-reference` holds them.

## English-native i18n (Spanish is retired; it goes as we touch it)
Inherited Spanish strings are still translation keys (js/core/i18n.js with js/data/lang-en.js). A slice that touches one
replaces it with its lang-en.js English (what the player sees stays the same) and removes the entry once nothing else
uses it; untouched ones stay. New user-facing strings, titles and buttons are English only, with no lang-en.js entry.
Player-entered text (nicknames) stays translate="no". In a touched file, Spanish comments become English, and a touched
Spanish or unclear identifier gets a descriptive English name once every use is read (all renamed together). Decision
2026-12-01-spanish-goes-as-we-touch-it.

## Move review rule
A move is reviewed when it matches its docs/specs/moves/move-intent.md entry, or (no entry) when Jess signs off its batch in
`batchReviewed`. A scenario waiting on an open owner decision is marked blocked, never guessed. Full text.

## Slice shape
Before any build, agree with Jess the slice's goal, how we know it is done, and the end-goal test (written first); the
slice's issue carries these as its done-condition. Then the prose plan and the build. A slice closes by updating every
doc, issue and plan it touched. Open decisions are asked plainly, together, with no default attached.

## Edit boundary and workflow
Dividing line: "does this change what the game does when you run it?"
- YES (game code, everything in pokehades/ except its tests, js/data/*.js, dev.html, build config, assets): prose plan in chat, wait for Jess's OK or edits, then
  build, run the harness and headless tests, and write to the repo. A plan approves only its own scope. Jess
  feel-tests each change, so applied changes are not called untested.
  - The plan holds NO CODE (no snippet, line or diff): files, locations, what changes, numbers, decisions, risks.
  - Exception: `js/data/changelog.js` is free-edit; check it still parses afterwards.
- NO (no plan to review): Markdown docs and tools/ (never ships). After a tools edit run `node tools/check.js --tools` (`--alltools` for an old-game script) and any
  smoke it touches.
- "No plan" and "free-edit" mean only that Jess does not review a plan first. Jess still decides WHEN anything is
  written. In a talk (design, brainstorm, questions), an answer or a ruling is not a request to write: keep it in chat,
  and record everything in one pass when Jess says so or wraps up the session.

## Project hooks
.claude/hooks enforce: coding-principles loaded before the first game-code or tools edit, asd-ste100 loaded before the
first edit of an STE doc, the import matrix of `pokehades/`, STE lint on each STE doc write and commit message, no em-dashes, no whole-file reads of heavy
files, decision front matter, the git allowlist. A build plan or plan check also gets one
`python tools/ste-lint-grammar.py --accurate --hard-only` run before Jess reads it (not a hook). Full text.

## Git and GitHub (what the assistant may do)
- MAY: read git state; commit on Jess's checked-out branch at slice boundaries (once `node tools/check.js` and
  `npm run format` are clean; a no-code commit skips both) and at session end; use `gh` for issues, labels, board
  items, and a PR from a branch Jess pushed. Never --amend or --no-verify.
- MUST NOT: move or publish history or change branches (push, pull, merge, rebase, reset, checkout, stash, branch
  create/delete...), merge or close a PR, or delete anything on GitHub. Give Jess the exact commands. Unsure: ask.
- Commit messages carry no "Co-Authored-By" line and no AI signature. Full text (the allowlist).
- A branch per slice: at a slice opening give Jess `git checkout -b <type>/<issue>-<name>` off the branch it belongs
  to; at its close the merge back with `--no-ff` and `-m "Merge #<issue>: <title>"`. Each machine once:
  `git config merge.ff false`, `git config pull.ff only`. Decision 2026-12-01-branch-per-slice-no-ff-merge.

## Project management and issue tracking
The assistant is also Jess's PM: agreed work becomes an issue on the "PokeSwarm" board (the board wins for what's
next), a ruling a docs/decisions/ file, and TODO.md is only the next-session handoff. Read docs/process/pm-workflow.md before
any tracker write.

## Performance stance
Vision first; ignore small per-frame costs. A visible framerate collapse (60fps to ~22fps at high enemy density) is a
FEEL problem to fix immediately.

## Prose style
No em-dashes, anywhere (chat included). Use commas, parentheses, "since"/"because" instead.

## Output format
Quick questions (about 20 lines or less): answer in chat. A real plan, concept map, review or report: Markdown with
Mermaid diagrams in docs/issue-files/issue-N/ (a letter suffix shares the parent's folder; two issues: issue-133-134;
no issue: a topic folder; kebab-case names). Tables fine, prose minimal, no code in plans. HTML only for script-generated pages.

## Requirement tags
Spec rules carry `[Approved]`, `[Legacy behavior]`, `[Proposed]` or `[Open]`; the later dated owner decision wins. Full text.

## Cross-document IDs
Cite an ID outside its defining file as `<file name without .md>:<ID>` (e.g. `combat-architecture:D16`); decisions
by file name alone. Full text.

## Where current rules live
Combat: docs/specs/moves/combat-rules.md. Per move: docs/specs/moves/move-intent.md. Move data shape: docs/specs/moves/move-axis-schema.md. Move runtime:
docs/specs/moves/combat-architecture.md. Progression: docs/specs/progression/boss-rework.md. Leader AI: docs/specs/gyms/leader-ai.md.
New game structure: docs/specs/engine/ecs-architecture.md. Tests: docs/process/test-first.md. Modules and build: docs/process/onboarding.md. Terms: docs/specs/glossary.md. Tuning: docs/specs/balance.md. The rest: full text.

## Which document wins
A decision's `Canonical:` spec beats the log; MOVE-INTENT beats COMBAT-RULES for its move; COMBAT-RULES beats the other
combat docs; subsystem specs beat the summary specs; archives are history; CLAUDE.md is the only home for agent rules. Full text.

## Coding conventions
- Descriptive names that say what a thing is for on their own; never one letter or an unclear abbreviation.
  An abbreviation is allowed only when it is an industry-wide or mainline Pokemon term (HUD, UI, DB, Lib, DEX, TM,
  HP), means that standard thing where it is used, and does not blur with a neighbouring name. Decision
  2026-12-04-219-abbreviation-rule.
- Use G.UI.ask, never confirm/alert/prompt.
- Combat-stat formulas and their constants (HP_SCALAR, SPEED_MEDIAN) live in G.Stats, never per entity.

## Debugging order (old game)
Load order first ("module undefined": the dev.html `<script>` list and NEED in js/main.js), then the MAINTENANCE flag
in js/main.js (`?dev` bypasses it). Debug on dev.html, not the built index.html (it does not expose G).

## Save-data migration safety
New save fields are absent from old saves: null-check and default every one. Never make Jess clear his save to test.
