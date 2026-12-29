---
title: "#268 the new game lives in pokehades/, the old game is frozen, and the rewrite absorbs 17 issues (Jess)"
date: 2026-12-28
issues: [268, 14, 44, 46, 48, 111, 187, 188, 189, 190, 192, 193, 194, 195, 197, 198, 200, 201, 202, 203, 204, 219, 256]
area: engine
canonical: "docs/specs/engine/ecs-architecture.md, Folder"
---
# 2026-12-28: #268 the folder of the new game and the freeze of the old game (Jess)

- The new game lives in `pokehades/`, in this repo. It has its own setup, and it imports nothing from the old game.
- The old game is frozen. It stays playable as a reference. It gets a fix only if it does not run.
- The rewrite absorbs #187 to #190, #192 to #195, #197, #198, #200 to #204, #219 and #256. These 17 issues close now. The body of #268 holds the requirement of each one.
- #191, #196 and #199 stay open for the copy to the new game. #111 stays open, and its gyms 3 to 8 go directly into the new game.
- The rewrite also absorbs #14, #44, #46 and #48, and they close now.
- The UI slices move to the new game: #105, #179, #180, #221, #230, #234, #237, #245, #246, #252, #257 and #260. Each one occurs when the new game gets its screen or panel.
- #247, #248 and #253 close, because they only remove code from the old game.
- Not chosen: a new repo. The specs, the issues and the old code are here, and the next slices copy much from them. Git can split the folder into its own repo later.

Canonical: docs/specs/engine/ecs-architecture.md, "Folder".
