---
title: "#268 the new game becomes a desktop app, and the wrapper is open (Jess)"
date: 2026-12-29
issues: [268, 216]
area: engine
canonical: "docs/specs/engine/ecs-architecture.md"
---
# 2026-12-29: #268 the new game becomes a desktop app (Jess)

- The game needs the full set of keys. A browser keeps some of them, for example Ctrl+W.
- The browser was only for ease, because the fork started there. `npm run dev` stays for development.
- The wrapper is open. Electron apps flicker on the OLED display of Jess, and the cause is not known.
- Before the work on manual aim (#175), Jess looks at the current room in a bare Electron window on that display.
- For the new game, this replaces decision 2026-12-26-216-hosted-build-only.

Canonical: docs/specs/engine/ecs-architecture.md.
