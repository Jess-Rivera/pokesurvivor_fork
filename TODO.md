# TODO, next-session handoff

Rewritten at the end of every session from what actually happened. Lines point at GitHub issue numbers;
the issue holds the detail, this file never copies it. Live backlog: `gh issue list` and the PokeSwarm board
(the board wins for "what's next").

## Getting up to date (either machine)
Jess normally runs `node tools/catchup.js` before the session and tells the assistant "catchup is fresh". The assistant
then reads catchup-latest.md and does not read this file for the briefing. The briefing prints the "Next" list below
with issue titles, the owner decisions, the triage list, the drift and the sync commands.

## Next (Jess 2026-12-01, updated 2026-12-29)
The 2026-12-07 library audit filed 12 issues under #126 (#245, #246 and #249 still open). Jess's order:
0. #268 the ECS rewrite (parent). Its body has the order. The rules and the ECS choices are written (docs/specs/engine/ecs-architecture.md). Now: #269 the first playable room in `pokehades/`, in small steps. Steps 1 to 4 are complete. The walk, the jump and the dash are complete. The imports go one way, and a guard enforces it. Next: the update of `CLAUDE.md` with Jess, then batch 3 (the plan is in docs/issue-files/issue-269/269-batch-3-plan.md), then the depth rule and the ghost style. After them: the speeds of the ground, or a Charmander sprite (ask Jess). Then the desktop window test (#270), manual aim (#175), the moves in batches, and #264 the map-card system. #265 and #266 wait for #264.
   The UI slices move to the new game, each with its screen: #245 #246 #221 (umbrella #105) #257 #230 #179 #180 #234 #237 #252 #260. The body of #268 has the list.
   Other UI items:
   - #255 the Profile tab returns in the cloud phase (deferred).
   - #254 missions rework: its own branch later (decision 2026-12-08-254-missions-rework-own-branch). A second
     grilling answers O1 to O13 of docs/issue-files/issue-254/254-grilling-findings.md.
   - Other: #220 pixelfx (lab first), #95 (smoke check only), #214,
     #110.
   - Triage: #183 #184 #185 #215 #220 #231 #251 #259.
   - Later: #158, #210, #249 and #261 (deferred), #211, #212 (it removes the touch layout editor), #207, #208.
   - Run 3's Silver pile feeds #131. #174 needs a slice opening.
1. #172: Character Upgrades, the account-wide list (Magnet, Card Reroll, Veto, PokeCoin %, Silver %, pockets).
   - Then #150, the start move picker. It needs a learnset rebake with levels and egg-move unlock data.
   - Split out: #164 (97b sidegrades), #165 (Mints, Capsules, Bottle Caps), #169 (leaders with upgrades).
2. #126 UI work, the umbrella tracker (children #105 #156 #158 #179 #180 #230 #237 #245 #246). Then #127 Main Menu v3.0.
   - #129 architecture review: the ECS rewrite absorbed run 1, and #191, #196 and #199 stay open for the copy to the new game. Run 2 is
     Leader AI.
   - #266 regions and map selection (blocked by #264). #111 (gyms 3 to 8, built in the new game) waits for #268, then #122.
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
