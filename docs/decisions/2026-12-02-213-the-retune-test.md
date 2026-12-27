---
title: "the retune test: relations first, a hard number only as the last resort and never a retunable one (Jess)"
date: 2026-12-02
issues: [213, 110]
area: engine
canonical: "docs/process/test-first.md, The cycle, step 3."
---
# 2026-12-02: the retune test, relations first and never a retunable number (Jess)

- Refines 2026-11-14-tests-check-relations-not-values (still the default) and how 2026-12-01-213-smoke-tests-four-rules
  rule 2 ("knows what right looks like") is met: a relation first, an exact value only as the fallback below.
- Default: a check is one of the four kinds, parity, does-what-it-says (made-up inputs), wiring (real data or a constant
  reaches its user unchanged) or shape.
- The retune test: a number that would change if the game were retuned is never written into a check, not even as a
  fallback. That covers tuning data (HP, weights, prices, card counts) and rule values (the 5 s swap lock, the 0.5 s
  i-frames, 2 dodge charges). The check reads the game's own constant: the lock in the swap's first frame equals
  G.Team.SWAP_LOCK, which tests that the variable is used, not what it is set to today.
- Fallback: a hard number only when no relation can say what the check means and the number cannot be retuned (the
  output of made-up inputs worked out by hand, a pokeapi fact such as 18 types or Snorlax's 460 kg, a pinned bug value).
- Not wiring: greps of how files are connected (dev.html order, NEED entries, regexes on game.js); those are cut.
- How a leader or a move reads in play stays Jess's feel test.
- Why: early tests pinned a number where a relation fit, so every retune turned them red with nothing wrong.
- Canonical: docs/process/test-first.md, The cycle, step 3.
