---
title: "Standing permission for read-only subagents; tool lists measured (Jess)"
date: 2026-11-29
issues: []
area: docs
canonical: "CLAUDE.md, Subagents"
---
# 2026-11-29: Standing permission for read-only subagents (Jess)

- [Approved] The main session may spawn a project agent whose `tools:` list is read-only (no Edit, Write or Bash)
  without asking. harness-runner has standing permission too (Bash, but it only runs checks). Other agents that can
  write or run commands are spawned only when Jess asks.
- Measured (Sonnet, same one-read task): every tool 42,055 tokens; 7 tools with Bash and Skill 20,444; Read, Grep,
  Glob only 10,310. Tool descriptions are the main cost, so each agent gets the smallest list that does its job.
- [Approved] Build harness-runner, spec-oracle, pokeapi-lookup and doc-drift now (.claude/agents/). ui-shot,
  test-author and plan-checker stay candidates (docs/AI Outputs/Agent Workflow/Subagent candidates.md).

Canonical: CLAUDE.md, Subagents
