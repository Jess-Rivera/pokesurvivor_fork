# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-28, end of talk 16 (Claude Code, home). Branch: docs/268-map-card-spec, ready to merge into main.

## START HERE
#268, the ECS rewrite. The body of the issue has the order. Step 1 (the rules) is complete. Step 2 is next: a talk about the ECS choices. Ask Jess about these items:
- The library. Jess leans to bitECS. The facts are in `docs/issue-files/issue-130/130-room-cards.md`, "ECS libraries" and "Vite".
- The Vite build that boots on `file://`, and plain JS or TypeScript.
- The system order, and the tests that stay.
- The issues that the rewrite absorbs: #111, #187 to #204, #219 and #256.

Step 3 is one small playable room. Its goal, its done-condition and its end-goal test come before its plan.

## Done this session
- The spec of the map cards: `docs/specs/world/map-cards.md`. The talk files of #130 are history.
- #267 is closed. The terms are in `docs/specs/world/glossary.md`.
- The rules of manual aim (#175): `docs/specs/moves/attack-controls.md`.

## Watch
- DEVLOG.md is a little over 40 KB. Rotate it soon.
- `git rm` is on the list of commands that only Jess runs.
- Put each `git commit` in its own Bash call. The STE commit hook can read the rest of a long script as the message.
- `G.DB.commit` takes no argument now. 30 calls in `js/` still pass `true` or `'run'`, and the argument does nothing.
- `run-review/run-review-look`, `move-shop/tr-shop-look` and `level-up/library-screen` can fail in a group run and pass alone.

## Open owner decisions
- #262: give old decisions the new areas `world` and `progression` or not (Jess: this can wait).
- #264 and #265: "Open questions" in `map-cards.md`, and the "Open" lists of the deck files. #175: the reward that replaces the "Bond" of a badge. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md and decision 2026-12-02-213-the-retune-test.
