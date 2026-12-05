# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-05 late afternoon (Quick, work). Branch: feature/126-ui-work-2 (push needed).

## START HERE
Jess closed #217 and #218. #218 merged into `feature/126-ui-work-2` (dca34b23).
1. At home, run `node tools/run-smokes.js --update-looks pause/pause-menu-look` and approve the new image. The stored image is from 09:24, before the bottom panel rebuild.
2. Pick the next #126 slice: #228, #227, #221, #222, #179, #181 or #180. #227 and #221 need triage first.

## Done this session
- Jess feel-tested #217 and #218. Both passed and closed. Jess merged #218 with `--no-ff`.
- Filed #228 (Move Trainer and TR Shop screens from the UI library) under #126.
- Decided: the second in-run shop is the `TR Shop` (decision 2026-12-05-228-tr-shop-name).
- Another Quick chat replaced the #223 linter with `.claude/skills/asd-ste100` (54a2cf74). #223, #224 and #225 closed as not planned.

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- Below Weather Notice sits at y 322 in `js/` and y 310 on the board. The board draws 16 px text lines.
- The pause detail keeps its EXP ring. The board takes it away. #227 or the pause rework owns it.
- `gacha-ui.js` still holds the berry pocket colours as hex. The token `color.rim.pocketBerries` exists now.
- No new #218 smoke ran red on the old HUD first.
- #110 lists the behaviors with no check. Re-Do revives with a bare `invuln = 2` in `player.js`.
- The linter swap (54a2cf74) has no DEVLOG entry or decision file of its own.
- DECISIONS.md and BALANCE.md are each 64 KB. Jess decides on a move of old entries to the archives.

## Open owner decisions
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
