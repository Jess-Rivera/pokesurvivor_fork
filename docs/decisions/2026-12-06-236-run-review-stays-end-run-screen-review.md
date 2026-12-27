---
title: "#236 Run Review keeps the #233 read-only pause menu, and #236 changes to the End Run screen review with #181 folded in (Jess)"
date: 2026-12-06
issues: [236, 181]
area: ui
canonical: "docs/specs/ui/pause-menu.md"
---
# 2026-12-06: Run Review stays, and #236 reviews the End Run screen (Jess)

- [Approved] Run Review MUST keep the read-only pause menu from #233 (#233 D12). #236 MUST NOT give Run Review a different design.
- [Approved] #236 changes scope. It rebuilds the End Run screen (`js/ui/run-ui.js`) from the UI library.
- [Approved] #236 MUST include the work of #181. #181 closes as folded into #236.
- [Approved] Run Review MUST show a new panel below the run stats of the selected Pokemon. The panel shows the friendship change and the fatigue change of that Pokemon from the run.
- [Legacy behavior] `G.Friendship.settleRun` returns the friendship and the fatigue before and after the run, for each team copy.
- Why: Jess reviewed Run Review after the #233 merge and accepted it as it is. The End Run screen still has the old look.

Canonical: docs/specs/ui/pause-menu.md.
