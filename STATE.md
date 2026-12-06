# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-06 (Claude Code, home). Branch: feature/228-run-shops.

## START HERE
#228 is open on `feature/228-run-shops`. Jess approved the build plan on 2026-12-06. A new session does the build.
- Plan: `docs/AI Outputs/Issue-228/228 - Run Shops Build Plan.md`. Its check: `228 - Run Shops Build Plan Check.md`.
- Rulings: decision 2026-12-06-228-shop-step-rules-from-the-build-plan. The plan holds A1 to A7 (Jess agreed).
1. Part 0 first: the 9 end-goal smokes. Each smoke MUST fail on the current code (R2).
2. Then Parts 1 to 7 in the plan order. Part 6 (`game.js`) stops the key that closes the shop from reaching the
   run (Esc to the pause menu, Space to a dodge).
- The plan has 1 issue draft, "Move slot look and slot reader". Do not file it until Jess agrees.

## Done this session
- #228 build plan: version 1, the plan check (1 blocker, 11 should-fix), version 2, then Jess's rulings O1 to O10.

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- The pause detail keeps its EXP ring. The board removes it. #227 or the pause rework owns it.
- #110 lists the behaviors with no check.
- DECISIONS.md (65 KB) and BALANCE.md (64 KB): Jess decides on a move of old entries to the archives.

## Open owner decisions
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
