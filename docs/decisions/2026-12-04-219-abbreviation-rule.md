---
title: "An abbreviation passes three tests or gets a full name; G.FX and G.VFX are renamed (Jess)"
date: 2026-12-04
issues: [219]
area: engine
canonical: "CLAUDE.md, \"Coding conventions\""
---
# 2026-12-04: Abbreviation rule, and the two effects modules (Jess)

- [Approved] An abbreviation is allowed in any name (G module, member, property, local) only when it passes all three:
  1. It is an industry-wide term (HUD, UI, DB, Lib) or a mainline Pokemon term (DEX, TM, HP).
  2. It means that standard thing where it is used (`def` holding a move or species entry fails, since Pokemon
     players read Defense).
  3. It does not blur with a neighbouring name (`FX` next to `VFX` fails).
- [Approved] Passing makes a short form allowed, not required (the stats use full words anyway).
- [Approved] G.FX (fx.js, the live effects that spawn, move, fade and draw each frame) and G.VFX (vfx.js, the attack
  art library that G.FX and projectile.js draw with) both get names that say which one they are. The names are picked
  in that slice's plan.
