---
title: "plan-checker built: it writes its own Check report, with standing permission for that one file (Jess)"
date: 2026-11-30
issues: [182]
area: docs
canonical: ".claude/agents/plan-checker.md; CLAUDE.md \"Subagents\"."
---
# 2026-11-30: plan-checker built with Write for its one report (Jess)

- Settles the [Proposed] tools line of 2026-11-30-plan-checker-approved: Read, Grep, Glob and Write. It writes one
  file, "<plan file name> Check.md" beside the plan, and edits nothing else (by its instructions; no hook enforces it).
- Standing permission covers this agent too: the main session spawns it without asking.
- No Bash, so no gh: the lead passes the issue text in.

Canonical: .claude/agents/plan-checker.md; CLAUDE.md "Subagents".
