# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-06 (Claude Code, home). Branch: feature/228-run-shops.

## START HERE
#228 is open on `feature/228-run-shops`. Jess approved the 3 board pages on 2026-12-06. The #228 body holds the spec.
Decisions 2026-12-05-228-shop-refusals-and-key-overlays and 2026-12-06-228-shop-steps-and-learn-status hold the rules.
1. Next step: the end-goal smokes (#228 "Done when" item 6). Each smoke MUST fail on the current code (R2).
   - The item 6 table does not test the new flow. The new flow has the two steps, the TR price for each Pokemon,
     the learn status icons and the anchored red refusals. Ask Jess which smokes to add for them.
2. Then the build plan (prose, no code), then the build.
   - `shops.js:reroll` changes: with no Pokemon chosen, the Move Trainer rerolls the offers of each Pokemon.
   - The status icons are in `assets/icons/learn-status/` (`tools/make_learn_status_icons.py`).

## Done this session
- #228 board pages: key overlays, the `TR Shop` title, the opening and default states, the status icons, the
  anchored refusal demo and the dynamic TR price. The Tooltip page lost its Unified tab.
- CREDITS.md credits the Noun Project icons. The pause look image is committed.

## Owed by Jess
- The folder audit: pick findings 1 to 6, 8 and 11, and a rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (audit item 1).

## Watch
- The spaCy install upgraded `anyio` to 4.16. The old `fastapi` of spotdl wants a lower version. If spotdl fails, tell the agent.
- The pause detail keeps its EXP ring. The board removes it. #227 or the pause rework owns it.
- #110 lists the behaviors with no check.
- DECISIONS.md (65 KB) and BALANCE.md (64 KB): Jess decides on a move of old entries to the archives.

## Open owner decisions
- #220: live or bake. #163: the type-to-material map and the shop price. #158: the pin and close icons.
- The words for "last Elite Four beaten". HUD-STYLE `[Open]`: Psychic rim against the bond pink.
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
