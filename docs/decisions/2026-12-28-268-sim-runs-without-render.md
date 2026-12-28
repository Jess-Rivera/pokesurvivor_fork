---
title: "#268 the sim runs without the render, and the player, a script and the AI send the same commands (Jess)"
date: 2026-12-28
issues: [268, 187, 200]
area: engine
canonical: "docs/specs/engine/ecs-architecture.md, The sim and the render"
---
# 2026-12-28: #268 the sim runs without the render (Jess)

- The sim and the render are separate. A script can run a full room in Node without a browser.
- The player, a script and the Leader AI send the same commands.
- The sim uses fixed time steps and seeded random numbers. It does not use PixiJS, Preact, the page, the audio or the saves.
- The sim reports events. The render, the audio and the run records read them and decide nothing.
- The reason: Jess wants the inputs to come from the player through the render, or from a script that runs sims.

Canonical: docs/specs/engine/ecs-architecture.md, "The sim and the render".
