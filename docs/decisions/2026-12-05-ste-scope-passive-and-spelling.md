---
title: "STE applies only to development text, the passive follows rule 3.6, and development text uses American English (Jess)"
date: 2026-12-05
issues: [223]
area: docs
canonical: ".claude/skills/asd-ste100/SKILL.md, \"Structural rules\" and \"Lexical rules\""
---
# 2026-12-05: STE scope, the passive voice and spelling (Jess)

- [Approved] The `asd-ste100` skill applies only to development text between Jess and the AI agents. It MUST NOT
  apply to text in the game, for example `lang-en.js` strings, `js/data/changelog.js` entries and UI labels.
- [Approved] Development text MAY use the passive voice only in descriptive text, and only when the actor is unknown
  (STE rule 3.6).
- [Approved] Development text MUST use American English spelling (STE rule 1.14). An edit to a text changes its
  British spellings. Game text and code identifiers keep their spelling.
- [Approved] The `asd-ste100` skill replaces `tools/ste/`. Issues #223, #224 and #225 close as not planned.
- Why: the upstream skill permitted the passive when the actor was not relevant, and the repo uses both "colour" and
  "color".
- Canonical: `.claude/skills/asd-ste100/SKILL.md`, "Structural rules" and "Lexical rules".
