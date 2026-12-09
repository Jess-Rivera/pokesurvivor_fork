---
title: "Grill rounds give no recommended answer; engineering items go in a Rulings table (Jess)"
date: 2026-12-05
issues: [223]
area: docs
canonical: ".claude/skills/grilling/SKILL.md, \"This repo\""
---
# 2026-12-05: Grill rounds give no recommended answer (Jess)

- [Approved] A grill round MUST NOT mark, order or word an option as recommended, preferred or best.
- [Approved] Each option gets a neutral label (Option A, Option B) and one factual trade-off sentence.
- [Approved] A grill round MUST NOT ask an engineering question (test engineering, code structure, tool choice).
  The agent puts each engineering item in a Rulings table before the round. Jess can veto each ruling.
- [Approved] The reply line drops "all yes" and "rest yes", because no recommendation exists to accept.
- Why: the rulebook asked for a recommended answer. The agent rules ban a rank for design options, and CLAUDE.md
  "Slice shape" asks open decisions with no default. A prior session ranked options, and Jess stopped it.
- Canonical: .claude/skills/grilling/SKILL.md, "This repo". The Quick grilling wrapper follows the same rule.
