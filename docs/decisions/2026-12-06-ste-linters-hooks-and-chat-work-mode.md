---
title: "STE gets two linters, three hooks and a chat work mode that Jess starts and stops (Jess)"
date: 2026-12-06
issues: [229]
area: docs
canonical: ".claude/skills/asd-ste100/SKILL.md, \"Chat\" and \"Linter\""
---
# 2026-12-06: STE linters, hooks and chat work mode (Jess)

- [Approved] `tools/ste-lint.py` MUST use only the Python standard library, for Amazon Quick. `tools/ste-lint-grammar.py` adds spaCy and the ASD dictionary on the home machine.
- [Approved] Dictionary findings and British spelling are advisory. The other levels are in the skill "Linter" table.
- [Approved] `.ste/ste-dictionary.json` MUST NOT go into the repo, because ASD permits no copy (PDF page 2).
- [Approved] The hooks use the medium model. They lint only the edited lines and list only hard findings. A commit message that has a hard finding stops the commit.
- [Approved] Before Jess reads a build plan or a plan check, the agent runs `ste-lint-grammar.py --accurate --hard-only` one time.
- [Approved] Chat uses STE from `/asd-ste100` until Jess types `no-ste`. The grilling skill loads it. The linters do not check chat.
- [Proposed] The after-write hook also lists British spellings on the edited lines, from decision 2026-12-05-ste-scope-passive-and-spelling.
- Why: a full advisory list costs about 12,000 tokens on each edit of a large plan.
- Canonical: `.claude/skills/asd-ste100/SKILL.md`, "Chat" and "Linter".
