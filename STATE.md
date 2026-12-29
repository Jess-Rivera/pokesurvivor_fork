# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-28, end of talk 18 (Claude Code, home). Branch: feature/269-first-playable-room.

## START HERE
#269, the first playable room in `pokehades/`. The body has the steps. Step 1 is complete: PixiJS fills the window with one color.
- Next is step 2, the ground: a checkerboard floor in flat colors that fits on the screen. Write a short plan with no code, then wait for the OK of Jess.
- `[Open]` for step 2: the size of the room, and a grid that Jess types or a grid that code makes. The tile size is 16 art pixels, as in the old game.
- Work in small batches (decision `2026-12-28-269-map-first-in-small-batches`). Stop after each batch for the review of Jess.
- A chat summary lists the changes. It does not explain the code, because the comments do that.

## Commands (from the root)
- `npm run dev`, `npm run check` and `npm run format`.
- One time on each machine, after the pull: `npm --prefix pokehades install`.
- `node tools/check.js` has three options: `--tools`, `--alltools` and `--old-game`. The header of the file explains them.

## Watch
- `npm run dev -- --port N` from the root loses the port. To use a different port, run `npx vite --port N` in `pokehades/`.
- ESLint does not read TypeScript yet. The import rules of `docs/specs/engine/ecs-architecture.md` need it when `sim/` starts.
- DEVLOG.md is over 40 KB. Rotate it soon.
- `git rm` is on the list of commands that only Jess runs.
- Put each `git commit` in its own Bash call. The STE commit hook can read the rest of a long script as the message.

## Open owner decisions
- #269: the starter and its moves, the enemies, the waves and the done-condition. Jess decides them after the map steps.
- #262: give old decisions the new areas `world` and `progression` or not (Jess: this can wait).
- #264 and #265: "Open questions" in `map-cards.md`, and the "Open" lists of the deck files. #175: the reward that replaces the "Bond" of a badge. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md, "The new game".
