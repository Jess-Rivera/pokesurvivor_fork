# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-28, end of talk 17 (Claude Code, home). Branch: docs/268-ecs-choices, ready to merge into main.

## START HERE
#268, the ECS rewrite. Steps 1 (the rules) and 2 (the ECS choices) are complete. Step 3 is next: the slice opening of one small playable room in `pokehades/`.
- Agree on the goal, the done-condition and the end-goal test with Jess before the plan. A part of the end-goal test: a full room runs in Node without a browser.
- Read `docs/specs/engine/ecs-architecture.md` and `docs/specs/moves/attack-controls.md` first.
- Before the first game code, `tools/check.js`, the format script and the project hooks must cover `pokehades/`. The old tests then leave the normal check.
- `[Open]` for the opening: the other folders in `src/`, the starter, the moves and the waves.

## Done this session
- The stack, the sim and render split, the system order, the folder, the freeze of the old game and the test rules: five `2026-12-28-268-*` decisions.
- The rewrite absorbed 17 issues. The body of #268 holds the requirement of each one.

## Watch
- DEVLOG.md is over 40 KB. Rotate it soon.
- `git rm` is on the list of commands that only Jess runs.
- Put each `git commit` in its own Bash call. The STE commit hook can read the rest of a long script as the message.
- The old game is frozen. Its known test problems are in DEVLOG.md.

## Open owner decisions
- The old game is frozen. Do the open UI slices (#245 to #248, #257 and the others in TODO.md) move to the new game?
- #14, #44, #46 and #48: close them as absorbed or not. The body of #268 holds their requirements.
- #262: give old decisions the new areas `world` and `progression` or not (Jess: this can wait).
- #264 and #265: "Open questions" in `map-cards.md`, and the "Open" lists of the deck files. #175: the reward that replaces the "Bond" of a badge. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md, "The new game".
