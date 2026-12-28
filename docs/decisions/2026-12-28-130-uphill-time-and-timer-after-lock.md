---
title: "#130 a walk uphill burns the timer faster, and the timer raises the wild level after the lock (Jess)"
date: 2026-12-28
issues: [130]
area: world
canonical: "docs/issue-files/issue-130/130-board-and-gym-call.md"
---
# 2026-12-28: #130 movement between heights and the timer after the lock (Jess)

- The player can walk between each two rooms that touch. No height difference stops the player.
- Uphill by 0 or 1, the timer burns at 1x. Uphill by 2, it burns at 1.5x. Uphill by 3 or 4, it burns at 3x. Downhill is always 1x.
- A steep corridor has lines of ledges. The player crosses each ledge in the downhill direction with a jump. The gaps in the lines alternate, so the walk uphill is a zigzag.
- After the lock, the timer continues. Each time it is empty, the wild level rises by 1 and the timer starts again.
- Each trench of Lt. Surge has a -1 cell at each end.

Canonical: docs/issue-files/issue-130/130-board-and-gym-call.md.
