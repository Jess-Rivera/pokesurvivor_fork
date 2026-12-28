---
title: "The STE grammar linter runs at the commit, and each write gets the simple linter (Jess)"
date: 2026-12-27
issues: [229]
area: docs
canonical: ".claude/skills/asd-ste100/linters.md, \"Hooks\""
---
# 2026-12-27: STE grammar lint moves to the commit (Jess)

- [Approved] `ste-lint-after-write.js` runs `tools/ste-lint.py` on each write. A file in `.ste/drafts/` gets `tools/ste-lint-grammar.py`, because no commit holds it.
- [Approved] `ste-lint-commit.js` runs `tools/ste-lint-grammar.py` (medium model) one time, on the commit message and on the changed lines of the docs in the commit.
- [Approved] A hard finding in the message stops the commit until the message is correct. A finding in a doc stops the commit one time in a session, because the agent can keep a finding and give Jess a `Kept as-is:` line.
- Replaces: the rule in decision 2026-12-06-ste-linters-hooks-and-chat-work-mode that each hook uses the medium model. The other rules of that decision stay.
- Why: the start of spaCy added about 4 seconds to each doc edit. The simple linter takes about 0.2 seconds.
- Limit: a commit that Jess makes outside Claude Code does not run the hook.
- Canonical: `.claude/skills/asd-ste100/linters.md`, "Hooks".
