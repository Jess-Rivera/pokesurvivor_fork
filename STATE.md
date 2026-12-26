# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-26, HUD-STYLE and UI-PALETTES prep for #262 (Quick, work). Branch: chore/262-repo-restructure.

## START HERE
#262 (repo restructure) comes before the #130 map method. The rules are in `docs/AI Outputs/Repo-Structure/`: `naming-rules.md` and `folder-structure.md`.
- `docs/UI-PALETTES.md` can go now. No code reads it, and no decision names it in `canonical:`.
- `docs/HUD-STYLE.md` waits for 3 items (`folder-structure.md` "Open" item 2):
  - the D2 Psychic rim note at the Psychic entry in `js/ui/lib/tokens/tokens.js`
  - the 38 `canonical:` fields that name HUD-STYLE, which point at the library after the edit
  - D4: delete the HUD-STYLE reference from the comments in 53 files. Ask Jess first about the files in `tools/library/`, because he said not to touch the library.
- Then the two code plans: the cloud code removal ("Open" item 5) and the data move out of `docs/move_rework_holding/` (item 4). Then the moves, each as a `git mv` commit and a path-fix commit.
- After #262 merges: the #130 map method.

## Done this session
- No new decision file for the HUD-STYLE delete. Decision 2026-11-30-126-hud-style-retires-slice-by-slice has a "Superseded in part" line, and its DECISIONS.md index line says the same.
- Jess answered D1 to D4 (`folder-structure.md` "Jess"). A rule that the library does not hold goes with the file.
- `tools/library/doc-colours.js` is hand-kept now. It holds only the 200 UI-PALETTES entries, and the board shows the same 45 Reference Not in Game rows. The board code did not change.

## Owed by Jess
- Check the board: Colours, then Reference Not in Game shows "135 reference colours".
- `npm run format`, `node tools/check.js`, then the commit and the push (session-end commands).
- From the last session: the gh commands (#262 to In Progress, close #216, two `area:` labels), the tag push and the room card terminology issue.

## Watch
- `tools/library_doc_colours.js` still exists. If someone runs it, it writes the HUD-STYLE entries back into `doc-colours.js`. Delete it with UI-PALETTES.
- `colours-pages.js` line 5 and lines 276 to 279 still name the generator. Jess said to leave them.
- `run-review/run-review-look` and `move-shop/tr-shop-look` can fail in a group run and pass alone.
- DECISIONS.md (69 KB) and BALANCE.md (65 KB): #262 generates the index and splits BALANCE.

## Open owner decisions
- #130: the map method. #252: the Cards Taken tooltip text. #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons. #237: the tooltip text, and numbers or names.
- The words for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
