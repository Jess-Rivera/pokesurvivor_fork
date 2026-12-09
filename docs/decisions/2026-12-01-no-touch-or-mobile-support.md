---
title: "touch and mobile are not supported (Jess)"
date: 2026-12-01
issues: [102, 72, 212]
area: engine
canonical: "this decision (no spec holds platform scope yet)"
---
# 2026-12-01: touch and mobile are not supported (Jess)

- The game is played with a mouse and keys (a controller later). Touch and mobile are dropped: new work builds no touch
  path, and a slice that meets one (the old team sheet's move tap in #102) removes it instead of porting it.
- Said by Jess as already decided ("we're dropping touch/mobile support"); no earlier record was found in the repo, so
  this file is its first written home.
- #72 (touch HUD panels) closed as not planned. The existing touch code (js/core/touch.js, the mobile pause button)
  is removed later as its own slice: #212.

Canonical: this decision (no spec holds platform scope yet).
