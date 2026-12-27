---
title: "#130 room cards are the map method, and a new room locks its doors until the last wave (Jess)"
date: 2026-12-27
issues: [130]
area: world
canonical: "docs/issue-files/issue-130/130-room-cards.md"
---
# 2026-12-27: #130 room cards are the map method (Jess)

- Room cards make the map (`[Approved]`). The player and the Gym Leader put rooms on a grid during play. The Poisson disc and height method, and the room graph methods, are not in use.
- The game gets a full rewrite to an ECS, because room cards need it (`[Approved]`).
- The doors of a room lock until the first clear of that room (`[Approved]`). A respawned room does not lock its doors. This rule replaces the walk across an unvisited room.
- Combat goes back to the pure mainline equations with the new fights (`[Proposed]`). The turn length and the fight length are `[Open]`.

Canonical: docs/issue-files/issue-130/130-room-cards.md.
