# TODO, next-session handoff

Rewritten at the end of every session from what actually happened. Lines point at GitHub issue numbers;
the issue holds the detail, this file never copies it. Live backlog: `gh issue list` and the PokeSwarm board
(the board wins for "what's next"). Old long-form notes (frozen 2026-11-08): docs/TODO-notes-2026-11.md, search only.

## Getting up to date (either machine)
Run `node tools/catchup.js` (prints the briefing and the exact sync commands, writes catchup-latest.md). Quick cannot run
node or gh: Jess runs it and points Quick at catchup-latest.md. Before leaving a machine: commit and push.

## Workflow (Jess 2026-11-30)
Agents built: mechanical-editor, harness-runner, spec-oracle, pokeapi-lookup, doc-drift, plan-checker, architecture-scout
(CLAUDE.md "Subagents"; the scout serves the improve-codebase-architecture skill). Run plan-checker on every game-code or tools plan before Jess reads it; pass it the plan path and the
issue text. ui-shot and test-author wait. Worktrees: docs/GIT-WORKTREES.md, parked (one slice at a time for now).

## Next (branch feature/126-ui-work-2; Jess 2026-11-30)
0. #186 (126a) built, Needs Playtest: Jess feel-tests the menu cursors and a confirm dialog, then closes it; #182
   closes on Jess's word (126a was its first real run). Decide on tools/run-smokes.js (known-failures baseline, the
   smokes run by script, harness-runner only to diagnose). Then the next #126 slice: the tooltip piece (#102, #158)
   or another screen's cursor copy onto MenuCursor. Triage #183 #184 #185 #203; run 3's Silver pile feeds #131.
   #174 shiny catches and #175 manual aim need slice openings. #179 Items Bag grid (ready).
1. #172 (split from the closed upgrades rework): Character Upgrades (account-wide list: Magnet, Card Reroll, Veto, PokeCoin %, Silver %, pockets),
   then the #150 starting-move picker (needs a learnset rebake with levels and egg-move unlock data). Split out: #164
   (97b sidegrades), #165 (Mints, Capsules, Bottle Caps), #169 (leaders with upgrades, blocked on slice C).
2. #126 UI work (standing tracker; #105 #180 #181 under it), then #127 Main Menu v3.0. #129 architecture review
   (standing tracker): run 1 combat loop filed #187 to #204 (suggested order in #129's run comment); run 2 is Leader AI.
   Triage #203 (suspected HUD cooldown bug). #130 regions and map selection.
   Parked: #111, then #122.
3. Later evolution branch: #177 Luxury Ball (1.5x friendship gains), #178 Rage Fist / Psyshield Bash imports (then
   Annihilape and Wyrdeer flags), #142 Shedinja, #143 Kingambit, #162 gym stones, #163 evolution materials shop tab
   (needs the type-to-material map and the shop price). #144 is deferred (cloud).
4. Board fixes (Jess, on GitHub): #160 duplicates #159 (close one); #151 #152 #153 and older closed issues still
   carry needs-playtest; #155 closed but labeled ready; no type label on #10 #79 #86 #110 #120 #121 #122 #131
   #159 #160; #29 in Blocked with no label. Tooltips: Jess to say what is wrong in general (new issue, or #102 and
   #158 under #126).
5. Owner decisions: the full list is in STATE.md "Open owner decisions" (catchup.js prints it with titles).
6. Small issue ideas: "A Adamant Eevee" (An before a vowel nature, rescue and Lost toasts); region type maps,
   PARKED; Kanto T6 rolls no hordes; tools/make_seo_pages.py is missing;
   js/ui/lib/tokens/tokens.js:244 names a smoke-ui-library that does not exist; the 16 old tools/smoke-ui.js failures (run shops, catch window height, Shop items and balls) have no issue.
7. Deferred hook (closed #91, part 2 C): Region Best's "gyms" must become gyms cleared on the final loop once #24 lands.

## Deferred (cloud and multiplayer phase, do not start)
Open an issue labeled `deferred`; old notes are in docs/TODO-notes-2026-11.md.
