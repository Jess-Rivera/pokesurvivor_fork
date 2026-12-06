# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-06 (Claude Code, home). Branch: feature/126-ui-work-2.

## START HERE
#228 is merged into `feature/126-ui-work-2` and closed.
1. The next slice is #230 (the shared move slot piece). Jess makes its branch off `feature/126-ui-work-2`.
- #232 (a child of #126): the level-up Reroll button goes away at 0 rerolls.
- #231: the size of the item icon in a bag slot.
- The board keeps one tab ("Current") on In Run - Active, Portraits and Modal. The Tooltip page lists its build facts.

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- The pause detail keeps its EXP ring. The board removes it. #227 or the pause rework owns it.
- DECISIONS.md (65 KB) and BALANCE.md (64 KB): Jess decides on a move of old entries to the archives.

## Open owner decisions
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
