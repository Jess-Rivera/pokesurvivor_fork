# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-08, session end (Claude Code, home). Branch: feature/243-244-bond-pink-hud-tokens (off feature/126-ui-work-2).

## START HERE
The slice #243 + #244 is open. The issues hold the goal, the scope and the done-condition. The tests are written and red.
1. Write the build plan in docs/AI Outputs/Issue-243-244/ (no code). Jess reads it before the build.
2. Red tests: `pause-detail/bond-pink-token` (11 copies of the bond pink in 6 files) and `hud/wayfinders/tokens`
   (no `G.HUD.WAYFINDER_STYLE`, and hex values in the wayfinder section of `js/ui/hud.js`).
3. The plan names the exposure of `G.HUD.WAYFINDER_STYLE`. The test reads it. The plan MAY change that shape.
4. After the build: one GPU frame-rate run at high density, then Jess feel-tests the Grass rescue arrow.
- Decision 2026-12-08-244-camera-test-layer-line sets the layer line. #256 (PixiJS) and #257 (overlay parts) are new.
- The board page `tools/library/levelup-mockups.js` still shows "Works on:" and "Team-wide". It is a board copy.
- `tools/library/team-detail-draft.js` is not prettier-clean (from before the pause menu rebuild).

## Owed by Jess
- Link #238 to #249, #251 and #252 as sub-issues of #126 (the hook blocks `gh api` writes). The commands are in the
  2026-12-07 DEVLOG entry.
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- `run-review/run-review-look` failed one time in a full smoke run and passed alone. It may fail under load.
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- DECISIONS.md and BALANCE.md are over 60 KB, and DEVLOG.md is over 46 KB. Jess decides on a move of old entries to the archives.

## Open owner decisions
- #252: the text of the Cards Taken tooltip.
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- #237: the tooltip text, and the multipliers as numbers or as names.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
