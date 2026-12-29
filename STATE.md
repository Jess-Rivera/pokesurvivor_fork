# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-29, end of talk 21 (Claude Code, home). Branch: feature/269-first-playable-room.

## START HERE
#269, the first playable room in `pokehades/`. The rules are in `docs/specs/world/rooms.md`.
- The jump and the dash are complete, and Jess likes the feel. A jump can cross walls.
- The depth order is built, but Jess did not approve it yet. First ask for the feel test: large room, `?crowd=200` for a crowd.
- Ask Jess: does a ghost show only behind terrain and objects? Is "y first, then z for the same position" correct for bridges?
- Then ask what is next: the speeds of the ground (river, mud, grass), or a Charmander sprite.
- Before manual aim (#175): the desktop window test (#270).
- Small batches (decision `2026-12-28-269-map-first-in-small-batches`). Stop after each batch for the review of Jess.
- In `npm run dev`: WASD walks, Space jumps, Left Shift dashes, `[` and `]` change the speed, R switches the room.

## Commands (from the root)
- `npm run dev`, `npm run check` and `npm run format`.
- One time on each machine, after the pull: `npm install`, then `npm --prefix pokehades install`.

## Watch
- Temporary code: `render/temporary-shot-tester.ts`, `render/temporary-speed-keys.ts`, `render/temporary-stand-ins.ts`, and the R key in `main.ts`.
- The component arrays are shared by all bitECS worlds. Thus only one world can run at a time.
- The root has TypeScript 6 only for ESLint, because its parser does not support TypeScript 7.
- The Gentle Forest art is only on the home machine. Never commit it.
- Vite permits one dev server for each project. If Jess runs one, use it for a browser test.
- `git rm` is on the list of commands that only Jess runs.
- Put each `git commit` in its own Bash call. The STE commit hook can read the rest of a long script as the message.

## Open owner decisions
- #269: the starter and its moves, the enemies, the waves and the done-condition. Jess decides them after the map steps.
- #269: the open questions of `docs/specs/world/rooms.md`.
- #269: the charges of the dash, and the limits and effects of the weight tiers.
- #175: which move the red dot shows.
- #262: give old decisions the new areas `world` and `progression` or not (Jess: this can wait).
- #264 and #265: "Open questions" in `map-cards.md`, and the "Open" lists of the deck files. #175: the reward that replaces the "Bond" of a badge. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md, "The new game".
