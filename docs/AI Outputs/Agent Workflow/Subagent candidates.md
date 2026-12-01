# Subagent candidates and the model-split workflow (2026-11-29)

Status: built 2026-11-29 (.claude/agents/, Sonnet): `mechanical-editor`, `harness-runner`, `spec-oracle`,
`pokeapi-lookup`, `doc-drift`. plan-checker built 2026-11-30 (Opus; Read, Grep, Glob and Write
for its one "<plan> Check.md" report; decision 2026-11-30-plan-checker-built), first real run pending. Still `[Proposed]`: ui-shot, test-author. Every agent stays on Sonnet unless noted.

```mermaid
flowchart LR
  A[Catch-up<br/>Opus] --> B[Design and grilling<br/>Opus]
  B --> C[Red end-goal test<br/>Opus or test-author]
  C --> D[Build<br/>/model Sonnet on long builds]
  D --> E[Slice close<br/>doc-drift]
  E --> F[Session end<br/>current model]
  D -. noisy runs .-> H[harness-runner]
  B -. spec questions .-> S[spec-oracle]
  B -. mainline facts .-> P[pokeapi-lookup]
  B -. before Jess reads .-> K[plan-checker]
  D -. fully specified edits .-> M[mechanical-editor]
  D -. screens .-> U[ui-shot]
```

## Candidates

| Agent | Job | Why | Model | Ease |
|---|---|---|---|---|
| harness-runner | Runs check.js and the named harnesses and smokes; returns only failures with key lines | Test output is long; likely the biggest context saver on builds | Sonnet | Easy, read-only plus Bash |
| spec-oracle | Answers "what do MOVE-INTENT and COMBAT-RULES say about X" with quote and file:section, applying "which document wins" | Big specs stay out of the lead context | Sonnet | Easy, read-only |
| pokeapi-lookup | Mainline facts from pokeapi-master (move effects, evolution methods, abilities) | Huge folder, heavy-read blocked; pure lookup | Sonnet | Easy, read-only |
| doc-drift | At slice close, greps the identifiers and rules the slice changed; lists docs that now disagree | Serves "a slice closes by updating every doc it touched" | Sonnet | Easy, read-only |
| ui-shot | Headless Chromium over http, screenshots a screen, checks text fit and layout | Screenshots are heavy in context; knows the http-fonts and GPU-flag gotchas | Sonnet | Medium |
| test-author | Writes the red end-goal test from the MOVE-INTENT entry and done-condition only, never seeing the build plan | Enforces relations-not-values by construction | Opus | Harder, judgment |
| plan-checker | Checks a plan against coding-principles, CLAUDE.md and the owning spec before Jess reads it | Fresh eyes on the plan; structural-review covers code after | Opus | Harder, judgment |

## Facts measured this session
- A subagent gets CLAUDE.md (the copy from session start), the memory index, the skill list and every tool by default.
  It does not run the session ritual. Each test call cost about 45K to 50K tokens for 2 to 4 tool calls.
- Hooks apply to subagents. The coding-principles gate reads the lead session's transcript, so a subagent passes it
  once the lead loaded the skill. Rule reminders now fire once per subagent (commit 9de09423).
- Keep each agent lean: a `tools:` list, an explicit read list, and "skip the rituals".
- Remeasured 2026-11-29 (both on Sonnet, same one-read task, both saw the trimmed CLAUDE.md): general-purpose with
  every tool 42,055 tokens; mechanical-editor with its 7-tool list 20,444. The cost is mostly tool descriptions
  (Agent, Artifact, PowerShell, ToolSearch), not CLAUDE.md. A Read, Grep, Glob only agent: 10,310.

## plan-checker trial (2026-11-30, #166)
- A fresh Opus session played the agent (read-only list, one report file) on the #166 Run Telemetry plan:
  docs/AI Outputs/Issue-166/166 - Plan Check (trial).md. 18 findings (1 blocker, 11 should-fix, 6 nits); the lead
  verified the key ones against the code and all 18 held, 0 false. It caught two false claims in the plan and a
  blocker (leader swaps and dodges read from the wrong side).
- Cost: $1.61, about 4 minutes, about 30 tool calls (cost file beside the report).
- Jess 2026-11-30: worth building. Opus, read-only (Read, Grep, Glob, plus gh issue view), one report file.

## Model-split rules (decided)
- Plan with Opus; `/model` to Sonnet only for long builds (caches are per model; pays after about 8 to 10 turns).
- Session end stays on the current model. No Haiku agents (Jess, 2026-11-29).
- Standing permission for read-only agents (no Edit, Write or Bash); the rest only when Jess asks (Jess, 2026-11-29,
  docs/decisions/2026-11-29-subagent-standing-permission.md).
