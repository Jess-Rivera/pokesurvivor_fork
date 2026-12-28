# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-28, #130 talk 12 (Claude Code, home). Branch: feature/130-maps.

## START HERE
Talk 12 of #130 completed the first pass of five leaders: Brock, Misty, Lt. Surge, Erika and Koga. Each leader has a file in `docs/issue-files/issue-130/`: `130-<leader>-deck.md`. Read `130-card-design.md` and `130-koga-deck.md` first.
The next step is Sabrina. The order for each leader: who the leader is in the source games, the Class card, the map, the deck, the Unique TM card. Jess usually writes the first version of a card, and the agent checks its literal text and its numbers.
Facts for Sabrina: her map has almost no level gain (43 to 43), but she MUST still be a threat. The current idea for her card is that the two sides swap hands.

## Done this session
- Card text is literal, and it has one rule for each line. "Increased" and "reduced" add. "More" and "less" multiply.
- Each leader deck has the same base of 19 cards. The first half of the deck of Brock probably changes to this base later.
- Height multiplies every number on a card. A walk uphill burns the timer faster. After the lock, the timer raises the wild level.
- The Gym cell is immune to adjacency effects.

## Owed by Jess
- An issue for the terminology of room cards.

## Watch
- `git rm` is on the list of commands that only Jess runs.
- Put each `git commit` in its own Bash call. The STE commit hook can read the rest of a long script as the message.
- `G.DB.commit` takes no argument now. 30 calls in `js/` still pass `true` or `'run'`, and the argument does nothing.
- `run-review/run-review-look`, `move-shop/tr-shop-look` and `level-up/library-screen` can fail in a group run and pass alone.

## Open owner decisions
- #262: give old decisions the new areas `world` and `progression` or not (Jess: this can wait).
- #130: the "Open" lists in `130-card-design.md`, `130-cell-bonuses.md`, `130-board-and-gym-call.md`, `130-levels-and-xp.md`, the five `130-<leader>-deck.md` files and `130-room-cards.md`. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/process/test-first.md and decision 2026-12-02-213-the-retune-test.
