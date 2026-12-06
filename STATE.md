# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-06 (Claude Code, home). Branch: feature/228-run-shops.

## START HERE
#228 is open on `feature/228-run-shops`. The build is done: Parts 0 to 7 of the build plan, one commit for each part.
1. Jess opens the contact sheet: `node tools/run-smokes.js --update-looks move-shop/move-trainer-look move-shop/tr-shop-look move-shop/forget-move-look`.
2. If Jess approves the 3 images, the agent commits `tools/smokes/looks/move-shop/`.
3. Jess feel-tests both shops on dev.html after a hard reload (#228 item 8).
4. Then the slice close: the doc-drift pass, the #228 issue update, and the merge commands for Jess.
- #230 (the shared move slot piece) waits on #228.

## Build notes for the feel test
- The Silver coins in the shop window and on the cards are still. The board shows a coin that turns on the window.
- The TR disc draws up to 0.5 s late on the first open of a run, because the item sheet loads on first use.
- In Move Trainer step 2, the keys cursor on a different row shows a second ring beside the ring of the chosen row.
- The replace ask has no note line. The old ask showed the price and the Silver left.
- `js/ui/run-shop-kit.js` is 506 lines. The plan said about 300.

## Owed by Jess
- The 3 look images and the feel test (START HERE).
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
