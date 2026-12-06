# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-06 (Claude Code, home). Branch: feature/233-pause-menu-library (off feature/126-ui-work-2).

## START HERE
#233 (the pause menu rebuilt from the UI library; it covers #227) has an approved board mockup. Next: the build.
1. Read decision 2026-12-06-233-pause-menu-mockup-rulings and the board page `mockups/pause` (tools/library).
2. Agree the done-condition and the end-goal test with Jess. Then write them on #233.
3. Write the prose build plan. The open items for the plan: the bag tooltips (#227), #100 (in or out), the held item
   bag. The game build MUST match the in-game Team menu panel, not the board copy.
- #234: the Team menu type chips end under the corner of the top bar (filed this session, ready).
- Not run this session: `node tools/check.js` and `npm run format` on the board files (Jess skipped them at wrap up).

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- The pause detail keeps its EXP ring. The board removes it. #233 owns it.
- DECISIONS.md (65 KB) and BALANCE.md (64 KB): Jess decides on a move of old entries to the archives.

## Open owner decisions
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
