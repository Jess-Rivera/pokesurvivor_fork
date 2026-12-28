---
title: "#268 the new game gets the minimum tests that show function and intent, with Vitest and no mutation files (Jess)"
date: 2026-12-28
issues: [268, 110, 120, 215]
area: engine
canonical: "docs/process/test-first.md, The new game"
---
# 2026-12-28: #268 the minimum tests for the new game (Jess)

- The new game gets the minimum number of tests that show function and intent.
- The kinds are the type check and import rules, system tests, room tests, browser tests, and the feel test of Jess. A room test runs without a browser.
- A new test needs a rule that Jess made, or a bug that a feel test did not find.
- Vitest runs the tests. New code gets no mutation files. For the new game, this replaces step 4 of "The cycle".
- The old tests stay with the old game and leave the normal check. A person runs them only for a fix to the old game.

Canonical: docs/process/test-first.md, "The new game".
