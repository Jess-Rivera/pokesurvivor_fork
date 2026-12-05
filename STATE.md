# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-05 afternoon (Quick, work). Branch: feature/218-run-hud-layout (pushed, c245753).

## START HERE
#218 sits in Needs Playtest. Jess passed the first feel test.
1. Finish the #218 feel test on dev.html (the list in the last #218 comment).
2. At home, run `node tools/run-smokes.js --update-looks pause/pause-menu-look` and approve the new image.
3. On a pass, close #218 and merge `feature/218-run-hud-layout` into `feature/126-ui-work-2` with `--no-ff`.
4. At home, run the #223 self-test (`tools/ste/rules.md` "Setup on each machine"). A pass frees #224 and #225.

## Done this session
- #218 run HUD: roster circles top left, two pockets bottom right, and the `DPS Panel Position` option.
- #218 also rebuilt the bottom panel to the #155 board look, with `bar.hpExp`, the new `bar.life` and `chip.status`.
- The HP, track, Lv and badge colours now use the Unified palette on each screen.
- Filed #226 (deferred co-op corner) and #227 (pause menu bags and the live trackers).
- Two decisions: 2026-12-05-218-run-hud-slice-start and 2026-12-05-218-bottom-panel-joins-the-slice.

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- Feel risks: the 40 x 17 chips beside the 2 px art, the dimmed slots, and the new HP green.
- Below Weather Notice sits at y 322 in `js/` and y 310 on the board. The board draws 16 px text lines.
- The pause detail keeps its EXP ring. The board takes it away. #227 or the pause rework owns it.
- `gacha-ui.js` still holds the berry pocket colours as hex. The token `color.rim.pocketBerries` exists now.
- The lint reads some nouns as "-ing" verbs (P10). P9 counts a code span as a word.
- No new #218 smoke ran red on the old HUD first.
- #110 lists the behaviors with no check. Re-Do revives with a bare `invuln = 2` in `player.js`.
- DECISIONS.md and BALANCE.md are each 64 KB. Jess decides on a move of old entries to the archives.

## Open owner decisions
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
