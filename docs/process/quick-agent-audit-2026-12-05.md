# Quick agent audit, 2026-12-05

Scope: the PokeSurvivor agent in Amazon Quick (its instructions, its Quick skills, its memory) checked against
CLAUDE.md, CONTEXT.md, docs/process/agent-rules-reference.md, .claude/hooks and .claude/skills. Read-only audit, nothing fixed yet.

## Status (same session)
- A1 to A7: agent instructions slimmed to Quick-only deltas (draft, Jess publishes). CLAUDE.md now carries the rules.
- B1 to B3: board-sync repurposed as a board check; end-of-session rebuilt from CONTEXT.md; catch-me-up reads
  catchup-latest.md first.
- B4: Quick wrappers added for grilling and triage. diagnosing-bugs and improve-codebase-architecture left unwrapped
  (both lean on running node).
- C1 to C3: covered by the "Stand-ins for the hooks" section of the new instructions.
- D1, D3: fixed (rules.js lang-en text; AGENT-RULES-REFERENCE design-reference line). Also fixed: grilling SKILL.md
  wrap-up pointed rulings at DECISIONS.md "after the split slice".
- D2: closed, no change (Jess). The plan is talked through in chat until agreed, then written once as the file.
- D4: closed, no change (Jess). DECISIONS.md and BALANCE.md stay as they are.
- E1: output-format memory now points at docs/issue-files.

## How rules reach each tool

```mermaid
flowchart LR
  CL[CLAUDE.md] --> CC[Claude Code at home]
  CX[CONTEXT.md] --> CC
  HK[.claude/hooks<br/>rules.js, guards] -->|enforced| CC
  SK[.claude/skills] --> CC
  CJ[tools/catchup.js] -->|auto on 'catch me up'| CC

  CL -->|read each session| Q[Quick agent]
  CX -->|read each session| Q
  AI[Agent instructions<br/>restate CLAUDE.md] -->|always loaded| Q
  QS[Quick skills<br/>catch-me-up, board-sync,<br/>end-of-session] --> Q
  SK -->|4 of 8 wrapped| Q
  CJ -.->|Jess runs, catchup-latest.md<br/>NOT read today| Q
  HK -.->|no hooks in Quick,<br/>on trust only| Q
  AI -. drift .-> X((stale rules))
```

## Findings

| # | Sev | Where | Finding | Fix |
|---|-----|-------|---------|-----|
| A1 | High | Agent instructions, i18n | Says leave Spanish literals, never translate in place. CLAUDE.md (decision 2026-12-01-spanish-goes-as-we-touch-it) says a touched slice replaces them with the English and removes the lang-en.js entry, and touched Spanish comments and identifiers become English. | Replace the section with a pointer to CLAUDE.md. |
| A2 | High | Agent instructions, overall | Restates about 15 CLAUDE.md sections. CLAUDE.md says it is the only home for agent rules; A1 is the drift that duplication produces. | Slim to Quick-only deltas (cannot run node, git, gh; drafts for Jess; device paths) plus "read CLAUDE.md first". |
| A3 | Med | Agent instructions, session start | Says read CLAUDE, CONTEXT, STATE, pull the board. CONTEXT.md now says CONTEXT + STATE, then `node tools/catchup.js` (Jess runs it, Quick reads catchup-latest.md). | Point at CONTEXT.md only. |
| A4 | Med | Agent instructions | Missing "Slice shape": agree goal, done-condition and end-goal test (written first) before any plan; open decisions asked together, no default attached. | Covered once A2 lands (CLAUDE.md read each session). |
| A5 | Med | Agent instructions | Missing branch per slice (`<type>/<issue>-<name>`) and the `--no-ff` "Merge #N: title" close. | Same as A4. |
| A6 | Med | Agent instructions, git | Commit gate is check.js AND `npm run format` clean (no-code commits skip both). After a build, harness + headless tests. Quick runs none, so Jess needs those commands before the commit command. | Add one Quick delta line: hand Jess the check, format and harness commands before any code commit. |
| A7 | Low | Agent instructions, saves | "Avoid making Jess clear his save unless no path" is softer than CLAUDE.md "never". | Follows from A2. |
| B1 | High | board-sync skill | Rewrites "## Open issues by area" in TODO.md. That section no longer exists (TODO is now Getting up to date, Workflow, Next, Deferred). end-of-session calls it. | Retire it, or repoint it to "check the Next list against the board and flag closed issues". |
| B2 | High | end-of-session skill | Never rewrites TODO.md "Next" (CONTEXT step 1), never files or drafts issues for agreed work, no docs/decisions file + DECISIONS.md index step, no archive step past ~40 KB, commit gate lacks `npm run format`. | Rewrite the skill from CONTEXT.md "Session end". |
| B3 | Med | catch-me-up skill | Ignores catchup-latest.md (exists, 05:25 today) and uses the REST API, which truncates. | Read catchup-latest.md first, check its time against the last commit, ask Jess to re-run if stale; REST API and the manual briefing as fallback. |
| B4 | Med | Repo skills | No Quick wrapper for grilling, triage, diagnosing-bugs, improve-codebase-architecture. Grilling matters most (open design questions). | Wrap grilling and triage at least, same pattern as coding-principles. |
| C1 | Med | Hooks, inject-rules | Claude Code gets path rules on first edit (game-code gate, data, ui: G.UI.ask and colours only from Tokens, Colours, Unified, lang-en). Quick never sees them. | Read .claude/hooks/rules.js before the first edit of a session. |
| C2 | Med | Hooks, decision front matter | New docs/decisions files need front matter (title, date, issues, area, canonical); check.js fails without it. No Quick skill knows. | Add to end-of-session and any decision write. |
| C3 | Low | Hooks, heavy reads | Quick's "never whole" list covers DEVLOG, BALANCE, DECISIONS only. Hook list adds the archives, move_rework_holding, sprites-meta, pokedex, pokesprite-index, moves-generated, learnsets, app.min.js. | Covered by reading CLAUDE.md "Efficient repository exploration" plus C1. |
| D1 | Med | Repo, .claude/hooks/rules.js | The lang-en rule still says "do not translate in place", so Claude Code at home gets the pre-2026-12-01 rule injected. | Update the rule text to match CLAUDE.md. |
| D2 | Low | Repo, CLAUDE.md | "Edit boundary" says prose plan in chat; "Output format" says a real plan is a Mermaid .md in docs/issue-files. | Jess picks one wording. |
| D3 | Low | Repo, AGENT-RULES-REFERENCE | "Commit a copy of the design reference under docs/ if needed": already at docs/reference/survivor-like-design-reference.md. | Drop the clause. |
| D4 | Low | Repo, doc size | DEVLOG 42.3 KB, DECISIONS.md 63.9 KB, BALANCE 64.5 KB, all past the ~40 KB archive line. STATE flags DEVLOG only. | Rotate at next session end. |
| E1 | Low | Quick memory | Output-format memory points at docs/ASCII Concept Maps/ (folder gone); CLAUDE.md says docs/issue-files/issue-N/. | Edit the memory. |

## Already in line

Edit boundary and no code in plans, changelog.js free-edit with parse check, local-first scope, no em-dashes,
git allowlist and no AI trailer, board wins over TODO, PM drafts for Jess, debugging order, performance stance,
coding-principles / structural-review / review-feedback / writing-check wrappers read the repo rulebooks live.

## Open questions for Jess

1. A2: slim the agent instructions to Quick-only deltas, or keep the restatement and just patch A1, A3 to A7?
2. B1: retire board-sync, or repurpose it as a Next-list check?
3. D2: plans in chat or as a docs/issue-files file?
