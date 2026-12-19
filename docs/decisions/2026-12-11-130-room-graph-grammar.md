---
title: "#130 room graph: N includes Start and Gym, a crossing is a minimap mark only, a graph grammar with our own engine replaces the chain generator (Jess)"
date: 2026-12-11
issues: [130]
area: engine
canonical: "docs/AI Outputs/Issue-130/130 - Game Direction and Maps.md (talk 3)"
---
# 2026-12-11: #130 room graph generator (Jess)

- N MUST count each node on the optimal path, Start and Gym included (`[Approved]`).
- A crossing in a drawing of the map MUST NOT add a room or change the world. It is only a mark on the minimap and in the lab (`[Approved]`). If a bridge room comes back, a bridge room on the optimal path MUST NOT count toward N.
- At most 1 crossing and a straight optimal path are goals for readability. They are not requirements (`[Approved]`).
- Each map gets a switch "Must have 0 crossings", off by default (`[Approved]`). How the switch makes a map planar is `[Open]`.
- A graph grammar MUST replace the chain generator in `tools/map-graph.js` (`[Approved]`). The engine is our own small engine. The Kiberon editor (https://gg.kiberonlabs.com) MAY help to sketch rules. No Kiberon code goes into the repo.
- The rule set is `[Open]`.
- Superseded in part 2026-12-19 by 2026-12-19-130-drop-graph-grammar: the graph grammar line and the Kiberon line above. The other rulings stay.

Canonical: docs/AI Outputs/Issue-130/130 - Game Direction and Maps.md (talk 3).
