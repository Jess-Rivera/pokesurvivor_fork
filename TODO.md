# TODO, next-session handoff

Rewritten at the end of every session from what actually happened. Lines point at GitHub issue numbers;
the issue holds the detail, this file never copies it. Live backlog: `gh issue list` and the PokeSwarm board
(the board wins for "what's next"). Old long-form notes (frozen 2026-11-08): docs/TODO-notes-2026-11.md, search only.

## Getting up to date (either machine)
Run `node tools/catchup.js` (prints the briefing and the exact sync commands, writes catchup-latest.md). Quick cannot run
node or gh: Jess runs it and points Quick at catchup-latest.md. Before leaving a machine: commit and push.

## Workflow (Jess 2026-11-30)
Agents built: mechanical-editor, harness-runner, spec-oracle, pokeapi-lookup, doc-drift, plan-checker, architecture-scout
(CLAUDE.md "Subagents"; the scout serves the improve-codebase-architecture skill). Run plan-checker only on game-code plans that go to Jess for approval, never on small or tools-only plans (Jess,
2026-12-01); pass it the plan path, the issue number and the issue body verbatim, no hints. ui-shot and test-author wait. Worktrees: docs/GIT-WORKTREES.md, parked (one slice at a time for now).

## Next (Jess 2026-12-01, updated 2026-12-06)
#233 (pause menu from the UI library, covers #227) has its board mockup approved (2026-12-06). Next: the #233 build on
`feature/233-pause-menu-library`. STATE.md "START HERE" lists the steps.

0. Next slice:
   - #126 children:
     - #233 the pause menu build (next; covers #227, maybe #100)
     - #234 Team menu type chips under the top bar corner (ready)
     - #230 the shared move slot piece
     - #232 the level-up Reroll button at 0 rerolls (triage first)
     - #221 item choice (overlaps #183) and #222 bond pick
     - #179 Items Bag grid, #181 run-end friendship and fatigue, #180 top bar colours
   - #220 pixelfx move visuals (lab under tools/ first)
   - #219 renames (ready, area:engine)
   - #105 is the umbrella for #221 and #222. #95 ready (smoke check only).
   - Folder audit (docs/AI Outputs/Repo-Structure): Jess picks the findings.
   - Triage: #183 #184 #185 #203 #215 #216 #220. #214 held move list into `js/data` (ready).
   - #110 lists the untouched harnesses and the behaviors with no check.
   - Later: #158 pin and nested tooltips, #210 online tips (deferred), #211 name tables, #212 touch code removal.
   - Run 3's Silver pile feeds #131. #174 and #175 need slice openings. Later: #207, #208.
1. #172: Character Upgrades, the account-wide list (Magnet, Card Reroll, Veto, PokeCoin %, Silver %, pockets).
   - Then #150, the start move picker. It needs a learnset rebake with levels and egg-move unlock data.
   - Split out: #164 (97b sidegrades), #165 (Mints, Capsules, Bottle Caps), #169 (leaders with upgrades).
2. #126 UI work, the umbrella tracker for #105 #156 #158 #179 #180 #181 #227 #230 #232. Then #127 Main Menu v3.0.
   - #129 architecture review: run 1 (combat loop) filed #187 to #204, in the order of its run comment. Run 2 is
     Leader AI.
   - Triage #203 (a possible HUD cooldown bug). #130 regions and map selection. Parked: #111, then #122.
3. Later evolution branch:
   - #177 Luxury Ball (1.5x friendship gains)
   - #178 Rage Fist and Psyshield Bash imports, then the Annihilape and Wyrdeer flags
   - #142 Shedinja, #143 Kingambit, #162 gym stones
   - #163 evolution materials shop tab (it needs the type-to-material map and the shop price)
   - Deferred: #144 (cloud) and #226 (co-op corner)
4. Board cleanup done 2026-12-01: #160 closed as a #159 duplicate, #29 to Accepted, #72 closed (no touch).
5. Owner decisions: STATE.md "Open owner decisions" holds the full list. catchup.js prints it with titles.
6. Small issue ideas:
   - "A Adamant Eevee": "An" before a vowel nature, in the rescue and Lost toasts
   - Region type maps (parked). Kanto T6 rolls no hordes.
   - `gacha-ui.js` berry pocket hex to the `color.rim.pocketBerries` token
7. Deferred hook (closed #91, part 2 C): Region Best's "gyms" becomes the gyms cleared on the final loop once #24 lands.

## Deferred (cloud and multiplayer phase, do not start)
Open an issue labeled `deferred`; old notes are in docs/TODO-notes-2026-11.md.
