# TODO, next-session handoff

Rewritten at the end of every session from what actually happened. Lines point at GitHub issue numbers;
the issue holds the detail, this file never copies it. Live backlog: `gh issue list` and the PokeSwarm board
(the board wins for "what's next").

## Getting up to date (either machine)
Jess normally runs `node tools/catchup.js` before the session and tells the assistant "catchup is fresh". The assistant
then reads catchup-latest.md and does not read this file for the briefing. The briefing prints the "Next" list below
with issue titles, the owner decisions, the triage list, the drift and the sync commands.

## Next (Jess 2026-12-01, updated 2026-12-28)
The 2026-12-07 library audit filed 12 issues under #126 (#245 to #249 still open). #256 PixiJS: deferred, it starts before #8. Jess's order:
0. #130 on feature/130-maps (`130-card-design.md`): all 8 leaders have a first deck, and the player has a starting collection (`130-player-deck.md`). Next are the signature tags of the leader cards and a pool for the centers of leader rooms. How the points of the player cards change the level, the energy costs, and more cell bonuses follow. Room cards are the map method of
   #130, and they need a full ECS rewrite. (issue to file) The room card terminology pass. The UI slices wait:
   - #255 the Profile tab returns in the cloud phase (deferred).
   - #254 missions rework: its own branch later (decision 2026-12-08-254-missions-rework-own-branch). A second
     grilling answers O1 to O13 of docs/issue-files/issue-254/254-grilling-findings.md.
   - On a new UI parent branch, #257 is first: the screen-fixed canvas HUD parts move to the overlay
     (decision 2026-12-08-244-camera-test-layer-line).
   - Then, on that branch: #245 start screen, #246 starter choice, #247, #248, #237,
     #234, #230, #221 (umbrella #105), #179, #180
   - Other: #260 the keys in the two-step menus (ready). #253 dead chip CSS (ready). #252 the teal text and the Cards Taken tooltips of the pause detail
     (ready, its tooltip text is open). #220 pixelfx (lab first), #219 renames, #95 (smoke check only), #214,
     #110.
   - Triage: #183 #184 #185 #203 #215 #220 #231 #251 #259.
   - Later: #158, #210, #249 and #261 (deferred), #211, #212 (it removes the touch layout editor), #207, #208.
   - Run 3's Silver pile feeds #131. #174 and #175 need slice openings.
1. #172: Character Upgrades, the account-wide list (Magnet, Card Reroll, Veto, PokeCoin %, Silver %, pockets).
   - Then #150, the start move picker. It needs a learnset rebake with levels and egg-move unlock data.
   - Split out: #164 (97b sidegrades), #165 (Mints, Capsules, Bottle Caps), #169 (leaders with upgrades).
2. #126 UI work, the umbrella tracker (children #105 #156 #158 #179 #180 #230 #237 #245 to #248). Then #127 Main Menu v3.0.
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
