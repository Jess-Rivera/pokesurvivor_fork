# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-07 (Claude Code, home). Branch: feature/238-levelup-library (off feature/126-ui-work-2).

## START HERE
#238 (the level-up screen from the UI library) is open. #232 (Reroll at 0 rerolls) folds into it.
1. Jess's calls (2026-12-07): the size of design C and the look of design A. Each Vitamin card takes its stat color.
2. The 20 card icons are done: `assets/icons/upgrade-card-icons/`, 64 px, white. `tools/make_upgrade_card_icons.py`
   makes them from `primitives/`. Next: Jess makes mockups that use the icons. Then the slice opening (goal, done,
   test) and the build plan. The build MUST bake the card colors into copies (no CSS mask tint on file://).
3. The board page is `tools/library/levelup-mockups.js` (mockups/level-up, committed in e2d4859f).
- The 2026-12-07 library audit is in docs/AI Outputs/Issue-126/126 - Library Audit.md. It filed #238 to #249.
- `tools/library/team-detail-draft.js` is not prettier-clean (from before the pause menu rebuild).

## Owed by Jess
- Link #238 to #249 as sub-issues of #126 (the hook blocks `gh api` writes). The command is in the 2026-12-07 DEVLOG entry.
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- DECISIONS.md and BALANCE.md are over 60 KB: Jess decides on a move of old entries to the archives.
- In design C, an Electric card's yellow rim is near the cursor yellow.

## Open owner decisions
- #238: one orange for Payload and Protein (the Unified pool has no orange): a new Unified orange, or a different ramp.
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- #237: the tooltip text, and the multipliers as numbers or as names.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
