---
title: "#216 the shipped build runs from a host, not from file:// (Jess)"
date: 2026-12-26
issues: [216, 130]
area: engine
canonical: "this file."
---
# 2026-12-26: #216 the shipped build runs from a host (Jess)

- The shipped build MUST run from a host, for example itch.io or a static server (`[Approved]`). It MUST NOT need to boot from `file://`.
- If Jess shares a zip, the zip MUST include Vite and instructions (`[Approved]`).
- The check for a built `dist/` is `vite preview`, because it serves the build over http (`[Approved]`).
- The ruling replaces the `file://` line in "ECS rules from Jess" of `docs/issue-files/issue-130/130-room-cards.md`. #216 closes, and #248 no longer waits on #216.
- `[Legacy behavior]` README line 156 and decision `2026-11-10-hud-on-preact-and-pngs-as-design-basis` give `file://` as the reason for `.js` metadata and for vendored Preact. Both describe the current code until the ECS branch.

Superseded in part: for the new game, 2026-12-29-268-desktop-app-wrapper-open replaces the host.

Canonical: this file.
