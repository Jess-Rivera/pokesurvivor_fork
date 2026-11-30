# TODO, next-session handoff

Rewritten at the end of every session from what actually happened. Lines point at GitHub issue numbers;
the issue holds the detail, this file never copies it. Live backlog: `gh issue list` and the PokeSwarm board
(the board wins for "what's next"). Old long-form notes (frozen 2026-11-08): docs/TODO-notes-2026-11.md, search only.

## Getting up to date (either machine)
Run `node tools/catchup.js` (prints the briefing and the exact sync commands, writes catchup-latest.md). Quick cannot run
node or gh: Jess runs it and points Quick at catchup-latest.md. Before leaving a machine: commit and push.

## Workflow (Jess 2026-11-29)
Done 2026-11-29: harness-runner, spec-oracle, pokeapi-lookup, doc-drift built; standing permission for read-only
agents and harness-runner (CLAUDE.md "Subagents"). Try each on real work; ui-shot, test-author, plan-checker wait.

## Next (Jess 2026-11-30: merge feature/138-146-lost-and-full-box to main, then a new branch)
0. #139 and #161 CLOSED 2026-11-30 (8c feel-tested). The branch merges to main now; #142, #143, #177 and #178
   drop back to item 3 (stubbed until a later evolution branch). Next branch is a break from evolution: Jess picks
   (suggested #166, item 1c). #144 is deferred. #180 and #181 sit under #126.
   #174 shiny catches and #175 manual aim are ready and need slice openings. #179 Items Bag grid filed (ready).
   Triage done 2026-11-29: nothing left in needs-triage. Ready: #100 #105 #158 #166 #174 #175. Blocked on an
   owner decision or issue (named in a comment on each): #74 #75 #93 #99 #101 #102 #107 #156 #165 #171 #176.
1. #172 (split from the closed upgrades rework): Character Upgrades (account-wide list: Magnet, Card Reroll, Veto, PokeCoin %, Silver %, pockets),
   then the #150 starting-move picker (needs a learnset rebake with levels and egg-move unlock data). Split out: #164
   (97b sidegrades), #165 (Mints, Capsules, Bottle Caps), #169 (leaders with upgrades, blocked on slice C).
1c. #166 run telemetry (ongoing data collection; feeds the #172 and #131 numbers). Slice opening first.
2. #126 UI unify (#61 first), then #127 Main Menu v3.0. #129 architecture review. #130 regions and map selection.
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
   the 15 old tools/smoke-ui.js failures (run shops, catch window height, Shop balls) have no issue.
7. Deferred hook (closed #91, part 2 C): Region Best's "gyms" must become gyms cleared on the final loop once #24 lands.

## Deferred (cloud and multiplayer phase, do not start)
Open an issue labeled `deferred`; old notes are in docs/TODO-notes-2026-11.md.
