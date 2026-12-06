# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-06 (Claude Code, home). Branch: feature/236-run-review-design (off feature/126-ui-work-2).

## START HERE
Jess merged #233 (the pause menu from the UI library, covers #227) into feature/126-ui-work-2.
1. Open #236. Its scope changed: the End Run screen from the UI library, plus the #181 friendship and fatigue
   panel in Run Review. Run Review keeps the #233 design (decision 2026-12-06-236-run-review-stays-end-run-screen-review).
- New shared piece: the kit `FieldBall` (js/ui/hud-kit-items.js) marks the Pokemon on the field on the pause roster
  and the run HUD roster. Rulings: decision 2026-12-06-233-feel-test-rulings.
- `G.MenuTeamDetail.Stats` now takes a `hexView` from the caller. #234 (Team menu chips) is still open for the
  Team menu, the catch screen and the keep-or-sell list.
- `tools/library/team-detail-draft.js` was not prettier-clean before this slice. It still is not.
- `assets/screenshots/icon-example-pause-menu-roster.png` is untracked (Jess's reference image).

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- DECISIONS.md (65 KB) and BALANCE.md (64 KB): Jess decides on a move of old entries to the archives.
- docs/HUD-STYLE.md still says `cursor.ring` marks the active roster circle. HUD-STYLE will retire, so it stays.

## Open owner decisions
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
