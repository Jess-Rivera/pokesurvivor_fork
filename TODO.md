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

## Next (branch feature/138-146-lost-and-full-box covers #138 to #146; Jess 2026-11-21)
0. #139 8c parts 1 to 3 feel-tested; part 4 (in-run flags, ready toast) BUILT 2026-11-30. Next session: Jess
   feel-tests part 4 (a Tangela with Ancient Power, Mantyke with a benched Remoraid, the toast), then 8c and #161 close.
   Branch work: #139 8c, #142, #143 (order in item 3); #144 is deferred. Merge to main after #143.
   #174 shiny catches and #175 manual aim are ready and need slice openings. #179 Items Bag grid filed (ready).
   Triage done 2026-11-29: nothing left in needs-triage. Ready: #100 #105 #158 #166 #174 #175. Blocked on an
   owner decision or issue (named in a comment on each): #74 #75 #93 #99 #101 #102 #107 #156 #165 #171 #176.
1. #172 (split from the closed upgrades rework): Character Upgrades (account-wide list: Magnet, Card Reroll, Veto, PokeCoin %, Silver %, pockets),
   then the #150 starting-move picker (needs a learnset rebake with levels and egg-move unlock data). Split out: #164
   (97b sidegrades), #165 (Mints, Capsules, Bottle Caps), #169 (leaders with upgrades, blocked on slice C).
1c. #166 run telemetry (ongoing data collection; feeds the #172 and #131 numbers). Slice opening first.
2. 8c in parts (prose plan, Jess's OK, tests first, build): part 1 friendship and fatigue DONE (plan file
   docs/AI Outputs/Issue-139/139 - 8c Build Plan Part 1.md); part 2 fatigue items, bag menu and Items Bag, Shop rows
   (F7) BUILT 2026-11-30 (Part 2.md); part 3 hearts, fatigue bar and the down arrow (F9 revised) BUILT 2026-11-30
   (Part 3.md); part 4 in-run flags and the ready toast (F12, F13) BUILT 2026-11-30
   (Part 4.md); the last 8c part. F14 (run-end screen) moved to #181 under #126. #161 closes when 8c closes. Opening: docs/AI Outputs/Issue-139/139 - 8c Friendship Slice Opening.md. #177 Luxury Ball and #178 wait on it.
   Jess: make #178 a sub-issue of #128 (the hook blocks gh api writes).
3. Then #142, #143, #162. #144 is deferred (cloud).
4. #163 evolution materials shop tab (new, with #162): needs the type-to-material map and the shop price.
5. #126 UI unify (#61 first), then #127 Main Menu v3.0. #129 architecture review. #130 regions and map selection.
   Parked: #111, then #122.
6. Board fixes (Jess, on GitHub): #160 duplicates #159 (close one); #151 #152 #153 and older closed issues still
   carry needs-playtest; #155 closed but labeled ready; no type label on #10 #79 #86 #110 #120 #121 #122 #131
   #159 #160; #29 in Blocked with no label. Tooltips: Jess to say what is wrong in general (new issue, or #102 and
   #158 under #126).
7. Owner decisions: the full list is in STATE.md "Open owner decisions" (catchup.js prints it with titles).
8. Small issue ideas: "A Adamant Eevee" (An before a vowel nature, rescue and Lost toasts); region type maps,
   PARKED; Kanto T6 rolls no hordes; tools/make_seo_pages.py is missing;
   the 15 old tools/smoke-ui.js failures (run shops, catch window height, Shop balls) have no issue.
9. Deferred hook (closed #91, part 2 C): Region Best's "gyms" must become gyms cleared on the final loop once #24 lands.

## Deferred (cloud and multiplayer phase, do not start)
Open an issue labeled `deferred`; old notes are in docs/TODO-notes-2026-11.md.
