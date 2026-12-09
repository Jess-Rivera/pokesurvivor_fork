---
title: "look tests are approved and compared on the home machine only; other machines skip them (Jess)"
date: 2026-12-02
issues: [213]
area: engine
canonical: "tools/run-smokes.js header (the look flag and tools/cache/smokes-machine.json)"
---
# 2026-12-02: look tests run on the home machine only (Jess)

- A look test (one that compares a screenshot with its approved image) exports `look: true`.
- The home machine approves and compares looks. Any other machine sets `{ "looks": false }` in its own
  tools/cache/smokes-machine.json (gitignored), and the runner skips its look tests with a one-line note.
- The same file may set `{ "lanes": N }` for that machine; the work laptop runs 4 lanes.
- Why: two GPUs never draw edges and fonts pixel for pixel alike. On the work laptop pause/pause-menu-look differed
  by 2,228 faint edge pixels (the menu itself unchanged), over the 0.1% tolerance, on every run.
- Not chosen: rendering looks on the CPU (slower, and unlike what the game shows), or a looser tolerance (could miss a
  real 1 px shift).
- Canonical: tools/run-smokes.js header (the look flag and tools/cache/smokes-machine.json).
