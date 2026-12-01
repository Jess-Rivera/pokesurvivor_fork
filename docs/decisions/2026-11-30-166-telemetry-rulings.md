---
title: "#166 run telemetry: committed traces in out/telemetry/, 10 s and 60 s rows, SimBus channel, both sides' gym swaps and dodges, every event tested (Jess)"
date: 2026-11-30
issues: [166]
area: engine
canonical: "#166 issue body; docs/AI Outputs/Issue-166/166 - Run Telemetry Plan.md"
---
# 2026-11-30: #166 run telemetry rulings (Jess)

- [Approved] Traces saved by hand (G.Debug.runTrace('save')) into out/telemetry/, committed; out/ is no longer
  git-ignored. The dashboard HTML is generated into the same folder and committed. Old #124 traces dropped.
- [Approved] Log everything listed in #166, no per-frame rows: a light row every 10 s, a heavy row every 60 s.
- [Approved] Channel: G.SimBus (replaces the two #124 hooks). Evolution: record the "ready to evolve" flags.
- [Approved] Gym rows carry both sides' swaps and dodges. The end-goal test forces every event kind.
- [Approved] tools/run-pace-summary.js retired. Leader decision traces stay in tools/cache/, this machine only.
- [Approved] Done: the pipeline plus two real runs by Jess, with the dashboard read together.

Canonical: #166 issue body; docs/AI Outputs/Issue-166/166 - Run Telemetry Plan.md
