# PokeSurvivor fork

The live game is `pokehades/`, an ECS rewrite in TypeScript. The game in `js/`, `css/` and `dev.html` is
frozen: read it for reference, fix it only if it stops running, and don't carry its patterns into new code.

## Commands (from the root)
- Run the game: `npm run dev`
- Types, imports, lint, format and tests: `npm run check`
- One test file: `npm --prefix pokehades test -- src/sim/systems/dash.test.ts`
- After a change in `tools/` or `.claude/hooks/`: `node tools/check.js --tools`
- Format: `npm run format`

## Session start
A hook loads `STATE.md` (in Quick, read it). Open your first reply with about 4 lines:
- What the last session, or the larger piece of work, was about (1 or 2 lines).
- What Jess said comes next, if Jess said (1 line).
- Only if the way forward is unclear: your recommendation and the reason (1 line).

Mention a git problem if the hook reports one. Look up anything more only when it is needed.

## Before work in pokehades/
- Before the first plan or edit there in a session, read `docs/specs/engine/ecs-architecture.md` in full, once.
  Other sessions don't need it.
- Give Jess a prose plan with no code, and build after Jess approves it. The approval covers only that plan.
  Tests, docs and `tools/` need no plan.
- Build one idea in a few short files, then stop for Jess's review.
- In the summary, list what changed, and name the folder of each new behavior and why it is there.

## Working with Jess
- Jess reads JavaScript well but is new to TypeScript. Comments say why, not what the code does.
- In a design talk, an answer is not a request to write. Record things when Jess says so.
- Ask open decisions plainly, without a default answer. Search `docs/decisions/` and the specs first.
- Ask for an exception to one of Jess's rules as its own question, not as a line in a plan.
- Jess runs push, pull, merge, branch and checkout. Give the exact commands to paste.

## Usage and subagents
- Jess's priorities, in order: 1. low use of the 5-hour and weekly limits, 2. a small main context.
- Start a subagent without asking only when it should lower total usage: a Haiku or Sonnet agent takes a job that
  would put a lot of text here and only the conclusion matters (wide searches, long logs, bulk mechanical edits).
- Otherwise work directly: a search or a short read costs less than a cold start. Run one agent at a time, unless
  Jess asks for more.
- Use Haiku for lookups and script runs, and Sonnet for the rest. Prefer a project agent in `.claude/agents/` that fits.
- Keep plans, design and game code in the main session, and read the engine spec there too.
- Ask for a short answer with file paths and line numbers, not pasted files.
- Ask Jess before you start an agent on Opus or a costlier model.

## Two tools, one repo
- Jess uses Claude Code at home and Amazon Quick at work. They share no memory, so anything the other tool
  needs goes in the repo, committed before a switch.
- Quick can't run node or gh. Jess runs those commands for it.

## Where things are recorded
- Rulings: one file each in `docs/decisions/`. The spec on its `Canonical:` line wins over it.
- Spec rules have tags. Text that Jess has not approved stays `[Proposed]`, also when you reword an approved rule.
- Work: GitHub issues on the PokeSwarm board. Read `docs/process/pm-workflow.md` before you change them.
- Session handoff: `STATE.md`. The `wrap-up` skill writes it at the end of a session.

## Scope and style
- Local single-player only. No cloud, accounts or multiplayer until Jess starts that phase.
- Names say what a thing is for, with no unclear abbreviations.
- No em-dashes, in files or chat.

## Searching
- Skip the frozen game, `pokeapi-master/`, `assets/` and the archives unless the task needs them.
