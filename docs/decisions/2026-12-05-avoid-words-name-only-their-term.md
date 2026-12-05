---
title: "An _Avoid_ word must not name the term above it, and its other meanings stay correct (Jess)"
date: 2026-12-05
issues: [223]
area: docs
canonical: "GLOSSARY.md, \"Keeping this file\""
---
# 2026-12-05: An `_Avoid_` word names only its own term (Jess)

- [Approved] An `_Avoid_` line gives the words that MUST NOT name the term above it.
- [Approved] Each word stays correct in its other meanings. For example, `GLOSSARY.md` calls the mutation runner a
  script, and `script` sits under Decider.
- [Approved] The STE linter reports each `_Avoid_` match as a P5 note, not a finding. Jess judges each note.
- Why: the agent read `_Avoid_` as a ban on the word in all text, and the first #223 plan said so (D2).
- Canonical: GLOSSARY.md, "Keeping this file".
