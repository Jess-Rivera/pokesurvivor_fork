# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-28, end of talk 15 (Claude Code, home). Branch: docs/268-map-card-spec.

## START HERE
Write `docs/specs/world/map-cards.md`, the one spec for the rules of the map-card system. It is the first part of #268 (the ECS rewrite). Jess agreed to this plan:
- It holds only the rules that are true now: map flow, board, heights, cards, energy, Patience, the Gym and the collection.
- Rulings from Jess get `[Approved]`. Ideas of the agent get `[Proposed]`, and open items get `[Open]`.
- The eight leader decks stay in their own files, because #265 changes them. The spec links to them.
- The talk files in `docs/issue-files/issue-130/` become history, and each gets a line at the top that points to the spec.
- Use one word for each concept, and list the words that Jess must choose (#267).

Read `130-card-design.md` first, then `130-board-and-gym-call.md`, `130-player-deck.md`, `130-levels-and-xp.md` and `130-cell-bonuses.md`. They win over `130-room-cards.md`. The decisions of 2026-12-28 win over all of them.

## Done this session
- #130 is closed and merged. New issues: #264 map-card build, #265 leader deck tuning, #266 later regions, #267 terminology, #268 ECS rewrite.
- #268 is the parent of #175 (manual aim) and #264.

## Watch
- `git rm` is on the list of commands that only Jess runs.
- Put each `git commit` in its own Bash call. The STE commit hook can read the rest of a long script as the message.
- `G.DB.commit` takes no argument now. 30 calls in `js/` still pass `true` or `'run'`, and the argument does nothing.
- `run-review/run-review-look`, `move-shop/tr-shop-look` and `level-up/library-screen` can fail in a group run and pass alone.

## Open owner decisions
- #262: give old decisions the new areas `world` and `progression` or not (Jess: this can wait).
- #264 and #265: the "Open" lists in `130-card-design.md`, `130-cell-bonuses.md`, `130-board-and-gym-call.md`, `130-levels-and-xp.md`, the eight `130-<leader>-deck.md` files, `130-player-deck.md` and `130-room-cards.md`. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md and decision 2026-12-02-213-the-retune-test.
