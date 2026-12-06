# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-06 (Claude Code, home). Branch: feature/233-pause-menu-library (off feature/126-ui-work-2).

## START HERE
#233 (the pause menu rebuilt from the UI library, covers #227): the agent built and committed it. Jess feel-tests it.
1. Get the feel test report from Jess. Fix each point that Jess reports.
2. If Jess approves the look, Jess runs `node tools/run-smokes.js --update-looks pause/pause-menu-look`. That test is
   the one red smoke (332 of 333 passed). The old image shows the Poke Ball.
3. Then close the slice. Update docs/PAUSE-MENU.md sections 1 to 5 and 7, the `mockups/pause` note ("DRAFT for
   approval"), the #233 and #227 comments and STATE.md. Give Jess the `--no-ff` merge into feature/126-ui-work-2.
- Differences from the plan, for the feel test:
  - The pocket icons now sit in the center of each well. This change also moves the icons on the run screen (maybe #231).
  - The HP bar is 200 px wide. The hex radius is 96. The text sizes come from the board.
  - The field Pokemon shows the `cursor` rim only when Jess looks at a different Pokemon.
  - The Trash pocket color is the token `color.attack.status`.
  - `pocket-tooltip-while-asking.js` is now `trash-pocket-tooltip.js`, because the dialog covers the menu.
- #236: Run Review gets its own design (ready). #234: the Team menu type chips (ready). #230: now ready.

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- DECISIONS.md (65 KB) and BALANCE.md (64 KB): Jess decides on a move of old entries to the archives.

## Open owner decisions
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
