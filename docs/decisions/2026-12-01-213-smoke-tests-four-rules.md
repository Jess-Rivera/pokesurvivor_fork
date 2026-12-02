---
title: "a smoke test is one small test of game functionality that knows what right looks like; no known failures (Jess)"
date: 2026-12-01
issues: [213]
area: engine
canonical: "tools/run-smokes.js header and the #213 issue body (the four rules)"
---
# 2026-12-01: smoke tests follow four rules, and the suite has no known failures (Jess)

- A smoke test is a single test of a single thing. Each one, and each harness and check.js check: (1) actually tests
  a condition, (2) knows what right looks like, so anything else fails, (3) is necessary for game functionality,
  (4) is the smallest test of one function or one group of interconnected functions.
- Rule 2 is met by a relation first, an exact value only as the last resort and never a retunable one (refined by
  2026-12-02-213-the-retune-test).
- Tests only test game functionality: dev tools (Move Review, smoke-move-review.js) get no smoke.
- No known-failures list: a red test means the game or the test is wrong, and it is fixed. Minor bugs found are fixed
  in the slice and the test rerun; a major one (needing a redesign) is reported after the full run with a proposed fix.
- One runner (tools/run-smokes.js): one headless Chromium with GPU flags, a fresh context per test, parallel lanes,
  files served from memory, `--failed` reruns only the last failures, one full run before a commit. Look tests compare
  approved screenshots; Jess approves new ones on a contact sheet. smoke-newcombat.js is deleted.
- Why: 25 to 40 minute runs with standing failures made every fix cost another full run.
- Canonical: tools/run-smokes.js header and the #213 issue body (the four rules).
