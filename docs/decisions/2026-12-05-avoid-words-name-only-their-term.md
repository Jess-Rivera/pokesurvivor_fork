---
title: "An _Avoid_ word must not name the term above it, and its other meanings stay correct (Jess)"
date: 2026-12-05
issues: [223]
area: docs
canonical: "docs/specs/glossary.md, \"Keeping this glossary\""
---
# 2026-12-05: An `_Avoid_` word names only its own term (Jess)

- [Approved] An `_Avoid_` line gives the words that MUST NOT name the term above it.
- [Approved] Each word stays correct in its other meanings. For example, `docs/specs/glossary.md` calls the mutation runner a
  script, and `script` sits under Decider.
- [Approved] Jess judges each use of an `_Avoid_` word (rule L2 in `.claude/skills/asd-ste100/SKILL.md`). No linter
  checks this rule, since `tools/ste/` no longer exists.
- Why: the agent read `_Avoid_` as a ban on the word in all text, and the first #223 plan said so (D2).
- Canonical: docs/specs/glossary.md, "Keeping this glossary".
