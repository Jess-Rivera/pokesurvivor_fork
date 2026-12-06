# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-06 (Claude Code, home). Branch: feature/228-run-shops (#229 merged at 2ccfd4bc).

## START HERE
#228 is open on `feature/228-run-shops`. The #228 body holds the spec. Decision 2026-12-05-228-shop-refusals-and-key-overlays holds the rules.
1. First build step: the 3 board pages in `tools/library/run-shops-draft.js` get the key overlays and the title `TR Shop`. Jess approves the pages. Then the end-goal smokes (#228 "Done when" item 6), then the build plan.
   - Keys on the default preset: team rows 1 to 6 (`swap_1` to `swap_6`). Offer cards, TR cards and popup slots I J K L (`attack_1` to `attack_4`). Reroll R. Leave has no key.
   - Reuse the roster key look: `teamText` with `TEAM_SLOT.key` (left -2, top 0). For the popup slots, use the HUD slot call `areaText(key, 20, AREA_FONTS.silver, 'left:-2px;top:4px')`.
   - Touch points: `runShopTeamRow`, `runShopCards`, `runShopButtons`, `forgetSlot`, the `trMartWindow` title, the page facts ("no keys", "key ... dropped") and the three page notes. No other draft calls these functions.
   - Ask Jess: a refused (dimmed) team row dims its key too, or keeps it whole as the status symbol does.
2. At home, run `node tools/run-smokes.js --update-looks pause/pause-menu-look` and approve the new image. The stored image is older than the bottom panel rebuild.

## Done this session
- #229 (closed): STE linters, hooks and chat work mode. Decision 2026-12-06-ste-linters-hooks-and-chat-work-mode. Skill `asd-ste100` sections "Chat" and "Linter" hold the rules.
- Chat uses STE from `/asd-ste100` until Jess types `no-ste`. Hooks lint each STE doc write and each commit message.

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- Below Weather Notice sits at y 322 in `js/` and y 310 on the board.
- The pause detail keeps its EXP ring. The board removes it. #227 or the pause rework owns it.
- #110 lists the behaviors with no check.
- DECISIONS.md (65 KB) and BALANCE.md (64 KB): Jess decides on a move of old entries to the archives.

## Open owner decisions
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
