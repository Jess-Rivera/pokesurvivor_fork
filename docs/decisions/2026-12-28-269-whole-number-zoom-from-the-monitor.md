---
title: "#269 the zoom is a whole number that comes from the monitor, not from the window (Jess)"
date: 2026-12-28
issues: [269]
area: engine
canonical: "docs/specs/world/rooms.md, The zoom"
---
# 2026-12-28: #269 a whole-number zoom from the monitor (Jess)

- The zoom of the old game followed the width of the window. Thus the art pixels had different sizes, and Jess did not like the result.
- The new zoom is always a whole number: 2x at 1080p, 3x at 1440p and 5x at 4K.
- The window does not change the zoom. A larger window shows more of the room.
- A consistent art style has priority over the same number of tiles on each monitor.

Canonical: docs/specs/world/rooms.md, "The zoom".
