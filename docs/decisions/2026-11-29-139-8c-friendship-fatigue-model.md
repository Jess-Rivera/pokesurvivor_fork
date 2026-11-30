---
title: "#139 8c friendship and fatigue: the run-end formula, fatigue build and recovery, three fatigue items, Luxury Ball field, two bars (Jess)"
date: 2026-11-29
issues: [139, 161, 128]
area: engine
canonical: "docs/AI Outputs/Issue-128/Acquisition v2 - Spec.txt section 6"
---
# 2026-11-29: #139 8c friendship and fatigue model (Jess)

- [Approved] Friendship changes once at the end of every run (win, loss or quit), using the fatigue the copy had at
  run start; rounded to a whole number and clamped 0 to 255. Gain = 0.75 x (field minutes + 0.5 x bench minutes)
  x gain mult, flat, no cap (120 field minutes for the common 90 points). Loss = (0.375 x fainted minutes + 10 per
  faint) x loss mult, no cap. A revive ends fainted time.
- [Approved] Gain mult 1 - 0.5 x fatigue below 80%; from 80% the exhausted line replaces it, 0.5 down to 0.1.
  Loss mult 1 + 0.5 x fatigue.
- [Approved] Fatigue: +0.4% per field minute, +0.2% per bench minute, none while fainted, up to 100%; -0.4% per
  minute of a run the copy sits out, down to 0. Fatigue items are used outside runs only.
- [Approved] Three fatigue items in the Main Menu Shop, each removing a share of current fatigue (diminishing,
  never 0): Moomoo Milk 20%, Lava Cookie 30%, Old Gateau 50%. [Proposed] prices 1,000 / 2,000 / 4,000 PokeCoins,
  TUNE until #166 shows PokeCoin income.
- [Approved] Luxury Ball: 1.5x gains, never losses. 8c adds a "caught in" ball field to copies; the multiplier
  waits for the issue that makes the ball catchable.
- [Approved] Display: a friendship bar (0 to 255, a tick at the evolve threshold, the number on hover) and a fatigue
  bar under it (0 to 100%, a tick at 80%) on the detail panel; an exhausted copy's team slot gets a warning mark;
  the Evolve tooltip names friendship. 8c builds friendship, fatigue and the items (closes the #161 stub).
- Resolves the [Open] items of 2026-11-21-139-oor-level-candy-sources-friendship-model. Grilling and charts:
  docs/AI Outputs/Issue-139/139 - Friendship Formula.md, tools/friendship-sim.js.

Canonical: docs/AI Outputs/Issue-128/Acquisition v2 - Spec.txt section 6
