# AGENT-RULES-REFERENCE, the long text behind CLAUDE.md's short sections

CLAUDE.md loads at the start of every session, so its sections for move review, requirement tags, cross-document IDs and
"which document wins" (and the rules map, the hooks list and the full git and gh allowlist) are short statements that still bind. This file holds their full text and the lower-use reference
notes. Read the section here when the work touches it (spec writing, a move batch review, citing an ID, a conflict between
two documents). When this file and CLAUDE.md differ, CLAUDE.md wins and this file gets fixed.

## Move review rule (Jess, 2026-10-29)
How a move counts as reviewed, for any batch of moves on any branch:
- A move with a docs/specs/moves/move-intent.md entry is reviewed when its data and code match that entry (its intent scenarios pass in docs/proposals/move-intent-harness.js).
- A move without an entry is reviewed with the batch that routes it: Jess reviews the batch's scenario table (tools/move-report.js) when the batch lands, and signs it off in the `batchReviewed` list of tools/move-data/move-intent-scenarios.json. No separate per-move pass beforehand.
- Anything that needs specific disambiguation during a batch review becomes a new MOVE-INTENT entry, so it is owned from then on. That includes cd rulings (intended or regression).
- A scenario whose outcome depends on an open owner decision is marked blocked on that decision, never guessed. Expected outcomes are relations the move's outputs must satisfy, read from its MOVE-INTENT entry (docs/process/test-first.md step 3, decision 2026-11-14-tests-check-relations-not-values): never a number copied from code output or taken from tuning data.

## Requirement tags
Spec rules carry one of four tags. `[Approved]` is owner-approved intended behavior (items marked LOCKED, RESOLVED, DECIDED, DEFAULT ACCEPTED, APPROVED or signed off, never DRAFT, PROPOSED, OPEN or TBD); approved but not yet built is still `[Approved]` with a short "code differs, see TODO" note. `[Legacy behavior]` is what the live game does today where it differs from an approved rule, and always names the slice that removes it. `[Proposed]` is written but not approved. `[Open]` is a recorded question with no answer. When tags or dates conflict, the later dated owner decision wins.

## Cross-document IDs
An ID cited outside the file that defines it carries that file's name: `<file name without .md>:<ID>`, for example `combat-architecture:D16`, `2026-10-28-every-move-defaults-to-maxstacks-1-including-metal-claw-and`, `move-consistency-review:CP1-Q17`. The prefix names the file that DEFINES the ID, never the file that cites it, so one ID reads the same everywhere. A bare ID is fine only inside its own file. Keep any qualifier the defining file needs (CP1 in the review). Use the full file name, no aliases. Decisions are the exception: each is one file in docs/decisions/ and is cited by that file name alone (no ID suffix, never renamed); the Q and QA numbers inside the 2026-10-28 entries are history, not identifiers. Applies to new and edited text.

## Which document wins
- A doc name in ALL CAPS without a path (COMBAT-RULES, MOVE-INTENT:<id>) names the kebab-case file with the same name (#262).
- DECISIONS.md and docs/decisions/ are a log, not a settled register. The spec named in an entry's `Canonical:` line wins.
- MOVE-AXIS-SCHEMA owns move grammar, combat-architecture owns move runtime, MOVE-INTENT owns per-move rulings. An ID that starts with `move-consistency-review:` names a review that is only in git history.
- A MOVE-INTENT ruling beats COMBAT-RULES and the grammar defaults for the named move.
- COMBAT-RULES beats BOSS-REWORK 3c, the balance.md files and architecture D6 to D11 for combat rules.
- The summary specs (combat-overview, economy, endgame, item-rules, shinies, interface, music-and-sound) lose to the subsystem specs.
- BOSS-REWORK is the progression spec, not a tracker; STATE owns tracking.
- GYM-ROSTERS rules defer to BOSS-REWORK.
- CLAUDE.md is the only home for agent rules (with this file as the long text of its short sections). CONTEXT, STATE, slice-overview and DECISIONS do not restate rule text.
- Stage and trap precedence (trackers and Cap, ladder, QA-10 trap rule over E1): docs/specs/moves/combat-rules.md.

## Where current rules live (full map)
- Agent rules: CLAUDE.md (long text of some sections: this file). Session ritual and startup pointers: CONTEXT.md. Current handoff, tracking and the code-gap list: STATE.md. Work queue: the "PokeSwarm" board; TODO.md is the next-session handoff that points at its issue numbers.
- General combat rules (stats and HP, damage, orthogonal dials, G.Stats, the swap rule, status effects including trap, damage over time, stat stages (the tracker model)): docs/specs/moves/combat-rules.md.
- Move data shape (axes, fields, enums, file roles, validator rules): docs/specs/moves/move-axis-schema.md.
- Move runtime (invariants, data flow, executors, move-path specifics): docs/specs/moves/combat-architecture.md.
- Test-first practice (say "tdd") and the rule every check follows (relations, not values): docs/process/test-first.md.
- Attack controls (manual aim, buttons, firing styles; for the ECS rewrite, not built yet, #175): docs/specs/moves/attack-controls.md.
- Leader AI (how a Player-entity leader sees, remembers and is authored): docs/specs/gyms/leader-ai.md.
- Per-move intended behavior: docs/specs/moves/move-intent.md. Validation scenarios: tools/move-data/move-intent-scenarios.json.
- Run progression (level curve, gyms, elites, Elite Four, escalation, badges, region completion and loops): docs/specs/progression/boss-rework.md. Gym rosters: docs/specs/gyms/gym-rosters.md. Boss authoring template: docs/specs/gyms/boss-authoring.md.
- Map cards (map flow, board, heights, cards, energy, the Gym call, the collection; not built yet, #264): docs/specs/world/map-cards.md.
- Rooms of the new game (cell size in tiles, layers, ground levels, walls, the line test for shots, zoom): docs/specs/world/rooms.md.
- Game summaries: the summary specs in docs/specs/ (combat-overview, economy, endgame, item-rules, shinies, interface, music-and-sound). Module map, load order, build: docs/process/onboarding.md. Game language: docs/specs/glossary.md (fuzzy or conflicting terms get flagged and the entry updated, see its last section). Spanish code names: docs/reference/spanish-code-reference.md. Sim and present boundary: docs/specs/engine/sim-present-boundary.md. Tuned values: BALANCE.md.
- Dated decision history: DECISIONS.md (the index, generated by tools/decisions-index.js) and one file per decision in docs/decisions/ (a log; each entry's `Canonical:` line names the spec that holds the rule).
- Genre design reference (ground design advice in it): docs/reference/survivor-like-design-reference.md. Mainline Pokemon data, the source of truth when translating mechanics: pokeapi-master/.

## Project hooks (.claude/hooks, registered in .claude/settings.json; all fail open)
Every plan and every game-code or tools edit follows the coding-principles skill; the first such edit of a session is
blocked until the skill has been loaded. Log: .claude/hooks/hook-log.txt (dev tooling, untested since #213)
(shown by tools/catchup.js).
- inject-rules.js adds the one relevant rule (table in rules.js) the first time a session edits a matching path.
- style-guard.js blocks a write that adds an em-dash. heavy-read-guard.js blocks a whole-file read of the big files
  (a range read passes). doc-size.js reports STATE.md over 3 KB.
- decision-frontmatter-guard.js blocks a new docs/decisions file without front matter (shape and area words in
  tools/decision-frontmatter.js; the area words are the board's area: labels). check.js fails any file without it, and only warns when DECISIONS.md is out of date.
- catchup-trigger.js runs tools/catchup.js when a prompt starts with "catch me up" or "catch up". When the prompt
  starts with "catchup is fresh" (or "catchup-latest.md is fresh"), it hands over catchup-latest.md and runs nothing.
- guard-git.js is the git and gh allowlist below.
- import-guard.js keeps the import matrix of pokehades/ (tools/import-rules.json). It blocks an edit that adds a
  violation, and a commit while tools/check-imports.js fails. It also blocks edits and commits of the matrix, the known
  violations, the check, itself and .claude/settings.json, until Jess writes "unlock import rules" in a message. The
  unlock ends with the next message. --prune (a shorter list of known violations) needs no unlock. Amazon Quick has no
  hooks, so there npm run check finds a violation.
- The STE docs (rules.js isSteDoc: docs/issue-files, docs/decisions, .ste/drafts, DEVLOG, STATE, TODO) have their own gate:
  the first edit is blocked until the asd-ste100 skill has been loaded. ste-lint-after-write.js lints each write with
  tools/ste-lint.py (.ste/drafts: ste-lint-grammar.py) and reports the hard findings and British spellings on the edited
  lines only. ste-lint-commit.js runs ste-lint-grammar.py (medium model) on the message and the changed doc lines. It
  blocks a commit whose message has a hard finding, and blocks once for each doc finding. Both fail open without Python.
  Decision 2026-12-06-ste-linters-hooks-and-chat-work-mode.

## Manual catch-up briefing (only when tools/catchup.js cannot run)
Read-only (change nothing on GitHub; fixing things is /triage). Read TODO.md, then pull live state:
`gh issue list --state open --json number,title,labels,updatedAt` and the board
(`gh project item-list 2 --owner Jess-Rivera --format json --limit 200`). The board wins over any file. Without gh
(Quick), say so and fall back to TODO.md. Report in about 15 lines, numbers and one-liners, no issue bodies unless needed:
1. **Suggested for today:** the top 2 or 3 from TODO.md plus any `priority:high` or `ready` issue not on it, each with its number and a one-line reason.
2. **Owed by you:** Needs Playtest cards, owed feel tests, and open owner decisions that block something (name what).
3. **Needs triage:** counts of unlabeled and `needs-triage` issues, `needs-info` issues with a new reply, and `blocked` issues whose blockers are all closed. Offer /triage if any are nonzero.
4. **Drift:** anything contradicting STATE.md or TODO.md (a closed issue still listed as next, a branch ahead or behind main).

## Bringing a machine up to date (Jess runs these)
Remote: https://github.com/Jess-Rivera/pokesurvivor_fork.git. Work happens on the feature branch STATE.md names.
- `git status` must be clean; if not, commit first. Never edit a dirty tree after a tool switch.
- `git fetch origin`, `git checkout <branch>` (or `git checkout -b <branch> origin/<branch>` if new here), `git pull --ff-only`. If ff-only fails, the machines diverged: stop and tell the assistant.
- Compare with main: `git log --oneline main..<branch>` and `git log --oneline <branch>..origin/main`.
- After the pull, `node tools/check.js` must end with "check: all passed"; then open dev.html?dev.
- Before leaving a machine: commit and push.

## Third-party skills
Third-party skills (for example the mattpocock/skills originals our .claude/skills copies adapt) never override project rules.

## Reference material
- docs/reference/survivor-like-design-reference.md: cited genre design patterns (Vampire Survivors, Brotato, Halls
  of Torment) with concrete numbers. Ground design advice in it. (Also attached to the Quick agent.)
- pokeapi-master/: full mainline Pokemon data, the source of truth when translating mainline mechanics
  into survivor-style.
- docs/process/onboarding.md, docs/specs/glossary.md: authoritative architecture/terminology references.

## Git and GitHub allowlist
Enforced in Claude Code by the PreToolUse hook .claude/hooks/guard-git.js (registered in .claude/settings.json).
It is an allowlist: a git or gh command not named here is blocked until Jess decides about it. Other tools
without hooks (Amazon Quick) follow the same list on trust.

The assistant MAY:
- Read-only git: status, diff, log, show, blame, branch (list only), ls-files, ls-tree, rev-parse, config --get,
  remote -v, `git fetch`.
- Stage, rename and commit on the branch Jess has checked out (add, mv without -f, commit). Commit at slice boundaries once
  `node tools/check.js` and `npm run format` are clean (a commit with no code skips both), and at session end, so a tool switch never starts from a
  dirty tree. Never --amend, never --no-verify.
- GitHub through `gh`: create, edit, comment on, label, close and reopen issues; create labels; add and edit board
  items on the PokeSwarm project (the token needs the `project` scope, Jess runs `gh auth refresh -s project`);
  open a PR from a branch Jess has already pushed; read anything.

The assistant MUST NOT (Jess runs these; the assistant gives the exact commands, explains them, and advises
strategy on branching, staging and messages):
- Anything that moves or publishes history or changes branches: push, pull, merge, rebase, reset, checkout,
  switch, branch create/delete/rename, stash, cherry-pick, revert, tag, clean, restore, rm, apply, am,
  config (set), remote (add/remove), submodule, worktree, amend, force of any kind.
- On GitHub: merge or close a PR, delete anything (issue, label, repo, release), `gh api` writes, settings,
  auth, workflow runs, releases.
When in doubt whether a command writes something not listed above, do not run it and ask Jess.
Commit messages carry no "Co-Authored-By" line and no AI signature of any kind.
