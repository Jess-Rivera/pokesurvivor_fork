# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-29, end of talk 22 (Claude Code, home). Branch: feature/269-first-playable-room.

## START HERE
**Next session: the update of `CLAUDE.md`, a talk with Jess first.** Facts for the talk:
- Much of the file is about the old, frozen game (Spanish text, debugging order, `G.*`, harnesses).
- The architecture of the new game is not in it. The session start reads only CONTEXT.md and this file. Thus a session can build without the engine spec, and the fake crowd broke that spec.
- Talk 22 added "Rulings and exceptions" and the import lines. Jess did not review them in full.

Then #269, the plan `docs/issue-files/issue-269/269-batch-3-plan.md`:
- Jess did not approve the build of 3a yet. Ask first.
- Read `docs/specs/engine/ecs-architecture.md` in full before each plan or edit in `pokehades/`. Jess approved each rule.
- After batch 3: the depth rule and the ghost style. Jess did not approve the depth order.

## Commands (from the root)
- `npm run dev`, `npm run check` and `npm run format`.
- One time on each machine, after the pull: `npm install`, then `npm --prefix pokehades install`.

## Watch
- Temporary code: the folder `temporary/`, and the R key in `main.ts`.
- A change to the import matrix or its guard needs the words "unlock import rules" from Jess. The guard is `.claude/hooks/import-guard.js`.
- In `npm run dev`: WASD, Space, Left Shift, `[` and `]` for the speed, R for the room, `?crowd=200` for a crowd.
- All bitECS worlds share the component arrays, so only one world runs at a time.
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
