# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-05 evening (Quick, work). Branch: feature/228-run-shops (pushed at aa88d5c1).

## START HERE
#228 is open on `feature/228-run-shops`. Jess agreed the goal, the done-condition and the end-goal test. The #228 body holds the spec, and decision 2026-12-05-228-shop-refusals-and-key-overlays holds the new rules.
1. If the #228 body on GitHub still says "Done when [Open]", run the `gh issue edit 228` command from the session end. The new body is in `.ste/drafts/228-body.md`.
2. First build step: the 3 board pages in `tools/library/run-shops-draft.js` get the key overlays and the title `TR Shop`. Jess approves the pages. Then the end-goal smokes (#228 "Done when" item 6), then the build plan.
3. At home, run `node tools/run-smokes.js --update-looks pause/pause-menu-look` and approve the new image. The stored image is older than the bottom panel rebuild.

## Done this session
- Jess opened #228 in two grill rounds and one follow-up. The #228 body holds rulings R1 to R12.
- New decision 2026-12-05-228-shop-refusals-and-key-overlays. A refused shop pick takes the cursor and shows a toast. Each pick target shows its key as a corner overlay. Reroll gets a `reroll` action that the player can bind (default R), in both shops and on the level-up screen.
- The forget-move look file points at the new decision, because the popup slots now show their keys.

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- Below Weather Notice sits at y 322 in `js/` and y 310 on the board. The board draws 16 px text lines.
- The pause detail keeps its EXP ring. The board removes it. #227 or the pause rework owns it.
- `gacha-ui.js` still holds the berry pocket colors as hex. The token `color.rim.pocketBerries` exists.
- No new #218 smoke ran red on the old HUD first.
- #110 lists the behaviors with no check. Re-Do revives with a bare `invuln = 2` in `player.js`.
- DECISIONS.md (65 KB) and BALANCE.md (64 KB): Jess decides on a move of old entries to the archives.

## Open owner decisions
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
