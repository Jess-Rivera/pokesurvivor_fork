---
title: "#209 smoke timing is judged on the home machine; a full-run timeout on the work laptop is not a known failure (Jess)"
date: 2026-12-04
issues: [209, 213]
area: engine
canonical: "tools/run-smokes.js header"
---
# 2026-12-04: #209 smoke timing is judged on the home machine; a full-run timeout on the work laptop is not a known failure (Jess)

- The work laptop is a weaker machine and Jess does other work on it while the suite runs. A smoke that times out
  there in a full run but passes when run alone is not a failure. Timing limits are judged on the home machine.
- Refines 2026-12-01-213-smoke-tests-four-rules (no known failures), as 2026-12-02-213-looks-on-the-home-machine-only
  does for look tests. A smoke that fails alone, or times out at home, is still a failure and is fixed.
- Seen 2026-12-04, each green alone: shop/ball-arrows-reach-cards (10.8 to 12 s in full runs), hud/player/level-rattle
  and pause-detail/move-class-icons. If ball-arrows-reach-cards is slow at home too, it splits into cards 1 to 9 and
  10 to 17.

Canonical: tools/run-smokes.js header.
