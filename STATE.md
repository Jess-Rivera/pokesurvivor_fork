# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-28, end of talk 19 (Claude Code, home). Branch: feature/269-first-playable-room.

## START HERE
#269, the first playable room in `pokehades/`. Steps 1 to 4 are complete. The rules are in `docs/specs/world/rooms.md`.
- Movement is next, with the pill bodies of the shot tester. The tileset and all other art wait until the movement feels good (Jess, 2026-12-28).
- The files in `src/` follow the folder table in `docs/specs/engine/ecs-architecture.md`, "Folder".
- Movement starts the ECS. Then ESLint must read TypeScript, and the project needs Vitest, for a test of the line of a shot.
- Work in small batches (decision `2026-12-28-269-map-first-in-small-batches`). Stop after each batch for the review of Jess.
- In `npm run dev`: WASD or the arrow keys move the camera, R switches the room, and the two markers show if a shot is clear.

## Commands (from the root)
- `npm run dev`, `npm run check` and `npm run format`.
- One time on each machine, after the pull: `npm --prefix pokehades install`.

## Watch
- Temporary code: `render/temporary-shot-tester.ts`, and the R key in `main.ts`.
- The Gentle Forest art is only on the home machine. Never commit it.
- Vite permits one dev server for each project. If Jess runs one, use it for a browser test.
- `git rm` is on the list of commands that only Jess runs.
- Put each `git commit` in its own Bash call. The STE commit hook can read the rest of a long script as the message.

## Open owner decisions
- #269: the starter and its moves, the enemies, the waves and the done-condition. Jess decides them after the map steps.
- #269: the open questions of `docs/specs/world/rooms.md`.
- #175: which of the four moves the red dot shows.
- #262: give old decisions the new areas `world` and `progression` or not (Jess: this can wait).
- #264 and #265: "Open questions" in `map-cards.md`, and the "Open" lists of the deck files. #175: the reward that replaces the "Bond" of a badge. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md, "The new game".
