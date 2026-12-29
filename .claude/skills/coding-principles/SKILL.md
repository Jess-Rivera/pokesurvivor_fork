---
name: coding-principles
description: Coding principles (YAGNI, KISS, DRY, separation of concerns, SOLID, Law of Demeter, small cleanups, conventions) mapped to this repo. Apply every time you write a change plan for game code or tools, and every time you write approved code, before handing either to Jess. Also use when Jess says "good coding practices", "reuse where you can" or "only build what is needed".
---

<!-- Adapted from JordanCoin/codingskills (MIT license, https://github.com/JordanCoin/codingskills), rewritten for this
repo on 2026-11-13 and condensed 2026-11-29. -->

# Coding principles

Apply without being asked: they shape the plan first (what to build, what to reuse), the code second. CLAUDE.md wins
wherever this file differs.

## Order when they conflict
1. Correct and safe. Save-field defaults, gyms.js validate(), the fairness floors and harness checks are correctness,
   never "complexity" to cut.
2. KISS (a reader follows it in 30 seconds). 3. YAGNI (only this slice). 4. DRY (once the pattern is real).
Unsure: pick fewer moving parts and say why in the plan.

## In the new game (`pokehades/`)
Every principle here applies. Where an example below names an old-game part, use this instead (the owning spec is
docs/specs/engine/ecs-architecture.md):
- Modules: normal imports and exports. No `G`, no dev.html or NEED entry.
- Reuse: search `pokehades/` for a helper. Never import from the old game: copy only what the slice needs, and the copy
  is then the correct version.
- Layers: one-way imports. The matrix is tools/import-rules.json (ecs-architecture.md, "The import matrix"), and a hook
  blocks a break. It cannot see behavior in the wrong folder, so ask of each piece: does it make something happen
  (`sim/`), show something (`render/`), or define something (`data/`)? A unit never gets its own copy of a rule, also
  in a test helper: it uses the same components and systems as the player.
- Game constants live in `data/`, not in the system that reads them. Drawing-only numbers stay in `render/`.
- One home for the stat formulas still holds. It is not `G.Stats`; the stats slice picks it.
- Tests: Vitest, few (docs/process/test-first.md, "The new game"). No harness and no mutation files.
- Types: no `any` to hide an error, and only the syntax that Node runs directly (so no `enum`).

## YAGNI
- One use case gets code for one use case. No setting, parameter or flag nothing reads yet; a parameter only ever
  passed its default goes. No registry or generic layer without two real users today. Cheap flexibility (a lookup
  table instead of an if chain) is fine.
- Deferred work (cloud, multiplayer, a later slice) gets a one-line note and an issue draft, never stub code.

## KISS
- Nesting at most three levels (early returns, guard clauses). One function, one job ("and" in its description means
  split). No bit hacks, chained ternaries or regex parsing where plain code reads better.
- No magic numbers in logic: a tuning number lives named in the module's frozen table (BASE, TUNE, CONF...) and in
  docs/specs/balance.md when it is a tuned value. Descriptive names, never one letter, in new or touched code.

## DRY
- Search for an existing helper first and name it in the plan. Usual homes: G.U (util), G.Stats (every combat-stat
  formula), G.UI.ask (every confirm), the UI kit's shared components, G.Gyms.perLoop (a value keyed by loop),
  G.LeaderPlanner.seeded (a seeded source), G.LeaderAI.Bag (an exact-rate bag), the gyms.js validator helpers, and
  the patterns next to the change (a dev warning like teamItemWarn).
- DRY is about knowledge: look-alike blocks that mean different things stay apart. Extract on the third real repeat.
  A helper needing several boolean flags to serve its callers means the copies were simpler; keep them.
- Data over branching: behavior varying by move, species or leader lives in a js/data table or a schema axis
  (docs/specs/moves/move-axis-schema.md), never in id checks in code. Code follows the owning spec; it never restates it.

## Separation of concerns and SOLID (vanilla JS modules on G)
- Data in js/data, rules and formulas in the owning system, drawing in js/ui and the overlays. Simulation never reads
  presentation, nor the reverse (docs/specs/engine/sim-present-boundary.md).
- The leader AI's four roles (Decider, Controller, Body, SimPass) stay blind to each other's jobs (LEADER-AI "FRAME").
  The planner reads only Belief's snapshot. A Player-entity leader is the player frame plus authored differences and
  works wherever the player's code path expects a Player.
- Validate at the boundary (gyms.js validate(), the save load); inside, trust the shape. Coordinating functions stay
  thin. Do not over-layer a short function.
- A G module taking on a second job is a split candidate; a new file costs a dev.html entry, a NEED entry and a
  rebuild, so say so. New moves, leaders and items extend through table entries, not code branches. Modules expose
  only what callers use. Pure functions take what they need as arguments, so the harness can hand-derive outcomes.
- These are heuristics; a tiny script or dev tool does not need them.

## Law of Demeter
Across a module boundary, do not reach through several objects for one value: ask the owner or pass it in, and take
the fields needed rather than another module's whole object. Plain data (a snapshot, a gyms.js entry, a move def) is
exempt. Inside one tightly coupled module a direct chain is often clearer.

## Small cleanups (inside the plan's scope)
- In lines the change already touches: fix a misleading name, remove proven-dead code, add a missing save-field
  default. List them in the plan as "touched-code cleanups" so the approval covers them.
- Anything bigger (over about 20 lines, or a second module) is its own issue draft. Do not "fix" what you do not
  understand: what looks dead may be a fallback; check callers and the spec first.

## Conventions
Follow the file's existing comment style, frozen tables, naming and G registration. New strings in English only (no
Spanish, no lang-en.js entries). Lines within 120 columns, then npm run format (the mutate files match exact line text).

## The plan check (before a plan goes to Jess)
For each part state: Reuses (helpers, tables, patterns); New (each function, setting, constant or file, and why
nothing existing fits); Not built (what it leaves out, with an issue draft for anything deferred); Where it lives (the
module and layer, and why it is the owner); Size (files that grow, any crossing 1000 lines); touched-code cleanups.
A new default or rule that changes game behavior is a standalone decision for Jess, never a line inside a part.

## The code check (before reporting a change written)
- Nothing added that the approved plan did not name; every new helper has a real caller and duplicates none.
- No new magic numbers; nesting at most three; one job and a descriptive name per new function.
- No feature checks bolted into a shared path; varying behavior lives in data where a table exists.
- Save fields null-checked and defaulted; lines within 120 columns.
- If the code had to differ from the plan, stop and say how before going further.
