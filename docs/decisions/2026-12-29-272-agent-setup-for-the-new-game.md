---
title: "#272 short setup files for the new game, and low usage comes first (Jess)"
date: 2026-12-29
issues: [272, 268]
area: docs
canonical: "CLAUDE.md"
---
# 2026-12-29: #272 the setup of the AI agents for the new game (Jess)

- `CLAUDE.md` holds only the facts that an agent cannot find in the repo. A rule with no exceptions is a hook.
- The old `CLAUDE.md`, `CONTEXT.md`, `STATE.md` and `TODO.md` are in `docs/old-game/` as a record.
- `CONTEXT.md` and `TODO.md` are gone. A hook loads `STATE.md` at the start, and the `wrap-up` skill does the end.
- `STATE.md` holds only the last work, the next step and temporary warnings. Open decisions are comments on their issues. The order of the work is on #268.
- A session starts with about 4 lines: the last work, the next step, and a recommendation only if the way forward is not clear.
- The priorities of Jess are low use of the 5-hour and weekly limits, then a small main context. An agent on a cheaper model can start without a question when it lowers the total usage.

Canonical: `CLAUDE.md`.
