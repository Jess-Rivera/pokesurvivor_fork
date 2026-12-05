# DEVLOG

Log of each working session. Append new entries at the END (the file is no longer reverse-chronological).
Keep each entry to about 6 lines: what changed, what was decided, what broke, where we stopped. Details go in DECISIONS or the harness.
Older entries were rotated to docs/DEVLOG-archive.md (latest rotation 2026-11-29). Rotate again when this file passes about 40 KB.

---

## 2026-11-22 (home), branch recovery; #139 8a candy designed
- Changed: moved from the stale feature/128-acquisition to feature/138-146-lost-and-full-box (dashboard commits
  cherry-picked, format pass and doc-colours regenerated, check.js passes). Lost-pokemon mutate: 10/10 caught.
  Wrote the candy decision file, the opening-doc revision and docs/AI Outputs/Issue-139/139a - Candy Build Plan.md.
  Filed #163 (materials shop tab).
- Decided: target 40,007 XP (3-stage fully level-based median; Quick's 33,084 was the 25th percentile); canon candy
  sizes; base 44,100 XP a full run; a drop ladder (Common to Jackpot) in G.Drops; elite floor weights; materials
  separate ladders, derived from the leader's type, one roll per source per loop, shop stock of one per beating.
- Broke: nothing. No game code touched.
- Stopped at: the 8a build plan awaiting Jess's OK on the fixed tier-to-size rule and two open items (elite berry
  and ground item beside the ladder; UberElite and elite counts). Part A is next.

## 2026-11-22 (home, Claude Code, evening): working-process cleanup
- Built tools/catchup.js (one command prints the whole catch-up briefing with issue titles, writes gitignored
  catchup-latest.md) and its harness. CONTEXT.md session start runs it; Quick reads the file Jess generates.
- Renamed docs/ASCII Concept Maps to docs/AI Outputs, sorted 132 files into Issue-N and topic folders, rewrote every
  path reference (153 files), updated the CLAUDE.md output-format rule (chat first, Mermaid file only for real plans).
- Merged the STATE and TODO overlap, dropped the stale issues-by-area list, refreshed the memory files.
- Broke: nothing. check.js passes. Stopped at: #139 8a awaiting the three candy plan answers.

## 2026-11-22 (home, Claude Code, night): #139 8a built except the Team menu (Part F)
- Replanned 139a: "upgrade" had been read literally. Now ONE drop function for every loot drop (tiers rarest first,
  stop at the first hit, Common otherwise, unnamed tiers fall to Common, weighted lists, roll count per source); candy
  is its own table. Fixed tier-to-size rule rejected. Candy tables, berries off elites, elite coins (4 to 7 worth 3)
  and Pokemon item approved. Built Parts A to E and G: G.Drops tiered entries, G.Candy, growth-curves.js, save key c.
- Tests: candy-harness (floor vs the pokeapi median), drops-harness cases, candy-mutate 13/13, smoke-gym banks candy.
- Broke: nothing. Stopped at: Part F, three questions logged in the decision file and STATE.

## 2026-11-23 (home, Claude Code): #97 upgrade numbers drafted in #131, telemetry issue
- Drafted the #97 numbers with Jess: exponential prices per level (x1.6 base stat, x2 crit/cooldown/regen), every
  per-copy price scaled by BST stars / 3, bands at OOR 1/10/20/40/80. Shape [Approved], numbers [Proposed] until real
  PokeCoin income exists (no trace has reached gym 1). Decision 2026-11-23-97-upgrade-price-shape-bst-and-bands.
- Opened #166 (PokeCoins in the run trace, a traces folder, an HTML telemetry dashboard), on the board in Triage.
- Fixed two Mermaid labels in the #97 design doc (a % sign breaks the parser).
- Broke: nothing. Stopped at: Jess designs the Team menu and Upgrade tab; next session builds them, then #97, then #139.

## 2026-11-23 (home, Claude Code): Team menu and Upgrade popup ruled on, mosaic background tuned
- Reviewed Jess's two sketches against the gap review; rulings in decision 2026-11-23-97-139-team-menu-and-upgrade-popup-rulings.
  Three slices with openings agreed: A #167 (new), B #139 Part F, C #97. The evolution tick and Give until control are gone.
- Opened #168 and built its tuning page (tools/library, Backgrounds): teal mosaic, level-up starburst, water waves in the
  light. Settings and rulings in decision 2026-11-23-168-mosaic-background-look-and-settings. Mounts with #167.
- CLAUDE.md: a commit with no code skips check.js and format.
- Broke: nothing. Stopped at: the slice A (#167) prose plan is next.

## 2026-11-23 (home, Claude Code): the new Team menu (#167) and its mosaic (#168) built
- Plan approved with six rulings (decision 2026-11-23-167-slice-a-plan-rulings). Rules first: G.TeamDraft and G.TeamList
  with the end-goal test (team-menu-harness, 18 mutations caught), then the library pieces (portrait states, field,
  toggle, chip.type, row.stat, cursor.bar, scroll.bar look, mosaic), the screen, and the old Team screen removed.
- Mosaic is a library piece the tuning page runs too; two settings; mosaic-harness; 60 fps at 1440p headless with GPU.
- Broke: nothing found. smoke-ui has 15 failures that were there before (same list on the commit before the screen).
- Stopped at: Jess's feel test of #167 and #168; then slice B (#139 Part F).

## 2026-11-24 (home, Claude Code): Team menu feel test, round 1 (#167)
- Roster saves at once, Back and Revert (by UUID), held Sell and tab buttons (button.glitch held), still silhouettes, the
  detail panel's equal bars with Moves in the lower one, no teal box on a selected Pokemon.
- Layout follows the window: fixed 30 px bars (round 2, was 48), side panels anchored, the grid fills; a small window scales the panels.
- Headless software rendering shows a see-through strip over the mosaic; not with a GPU or in a headed window.
- Jess approved rounds 1 and 2. Empty wells show in boxes (drawn only; autosort kept, no saved spots). Next: slice B.
- Closed #167 and #168. Stopped at: slice B (#139 Part F) prose plan, next session.

## 2026-11-24 (home, Claude Code): candy in the Team menu (#139 Part F)
- Jess ruled on eight open points (decision 2026-11-24-139-part-f-candy-in-the-team-menu). Rules first: candy-harness, 18 of 18
  mutants caught. Then the XP bar, Level Up on slots and the detail panel, the EXP Bag popup, pointer-dragged candy, bursts.
- Chromium starts no browser drag while Shift is down, so candy is dragged by pointer. Toasts no longer take clicks.
- Driven headless on file:// at 1920x1080 and 1280x720 (drags scaled down too). smoke-ui: the same 15 old failures.
- Jess feel-tested it: all good; the popup's position waits for drag windows (#158). Stopped at: slice C (#97 popup).

## 2026-11-26 (Claude Code, home), #97 slice C: Upgrade popup grilled and built
- Grilled the plan's eight open questions (decision 2026-11-26-97-upgrade-popup-open-questions); #169 leaders split out.
- C1 catalog, BST-star prices (3-star floor), OOR bands, per-upgrade save caps; old upgrades and save.pupg unread.
- C2 raised bases in G.Stats (attackFactor, applyPlayerDefense, Player HP/Speed/dodge), crit, Cooldown, Regeneration++.
- C3 the popup as a Team menu piece, sketch names, hover preview; old B/W screen removed; attack colour tokens added.
- Found: smoke-pause-menu throws in the EV section before this slice too (#170). Stopped at: Jess's feel test of #97.

## 2026-11-26 (Claude Code, home, later), #97 slice C review and follow-ups
- Reviewed C1 to C3 (report: docs/AI Outputs/Issue-97/97 - Slice C Review.md). Rules, stats and saves match the plan.
- Fixed: buying a card out by keys dropped the cursor onto the Team menu behind the popup (Enter lifted slot 1).
- Built from the sketch (the plan had missed it): switch arrows by the portrait, wrapping, hidden with one member, Q / E
  and 1 to 6; E is a mirrored glitch button. Card shine dropped (it was in the sketch; I first said it was not). #171 filed.
- Team menu arrow keys follow the cursor bar (slot buttons, slot, grid). Up from the box tabs left as is (Jess).
- Stopped at: Jess's feel test of the whole slice, then close #97 slice C.

## 2026-11-26 (Claude Code, home, afternoon), #97 and #145 closed, #172 filed, #146 opened
- #97 slice C feel test passed; the only bug, "Needs Lv N" running past the buy button, now reads "Lv N". #97 closed;
  the account-wide remainder is #172 (Character Upgrades).
- #145 built test first: the damage class badge (Jess chose assets/icons/category over a text pill) beside the move name
  in every move tooltip. Feel-tested, closed. Found: smoke-pause-menu's hex check fails with #97 upgrades (on #170).
- Explained thin Gen 8 and 9 learnsets: the imported moves are all Gen 1 to 6, and the bake unions every game.
- Stopped at: #146 slice opening written, four open decisions wait for Jess.

## 2026-11-26 to 27 (Claude Code, home), #146 keep-or-sell list built and closed
- Jess answered the four opening decisions (decision 2026-11-26-146-keep-or-sell-open-decisions); the look was sketched
  on the library board first (main.keepOrSell) and approved with three fixes.
- Built: overflow catches wait in save.heldCatches; the Main Menu list (fitting catches start as Keep, Keep refused past
  the free places), Make Room round trip through the Team menu, Confirm or Esc places and sells; unanswered sells on load.
- Tests: keep-sell-harness, smoke-keep-sell. Feel test passed 2026-11-27; #146 closed. Follow-up filed: #173.
- Stopped at: #173 next; the branch stays open for #139 8b and 8c, #140, #141, #142, #143 before the merge to main.

## 2026-11-27 (Claude Code, home), #146 closed, #173 opened
- #146 feel test passed; closed. Corrected the handoff: the branch stays open for #139 8b and 8c, #140 to #143.
- #173 opening written; Jess ruled (decision 2026-11-27-173-held-catch-fully-rolled-and-owned-box): the whole copy rolls
  when the catch window opens, both the catch screen and the keep-or-sell list show it, the list gains an owned box
  (team copies included) the cursor can enter; the look is sketched first from Jess's mockup. Filed #174 (shiny catches).
- Stopped at: Jess agrees #173's goal, done and test and drafts the mockup.

## 2026-11-27 (Claude Code, home), #173 built
- Jess's two mockups ruled (decision 2026-11-27-173-mockup-short-detail-panels): short detail panels either side of the
  catch window and the keep-or-sell list, hover previews and a click pins, Esc unpins first, owned Sell by Team rules.
- Built: held catches carry the copy rolled at the catch window (G.Copies.place, obtain takes it, held copies cleaned
  on load); the Team detail panel split into shared pieces; catch window 948 px; keep-or-sell 948 x 600 with owned box.
- Tests: keep-sell-harness +6 sections, smoke-keep-sell #173 part, new smoke-catch-detail; all pass. Jess felt it once.
- Stopped at: fuller feel test, then close #173.

## 2026-11-27 (Claude Code, home), #173 closed
- Jess's fuller feel test of the held catch compare passed; #173 closed with a comment.
- Smokes rerun: smoke-ui had one new failure, a stale check expecting the hover tooltip #173 replaced with side panels;
  the check now looks for the right side panel, back to the 15 old failures. smoke-pause-menu: the known #170 only.
- Drift: TODO and STATE no longer cite closed #97 or #173.
- Stopped at: branch work (#141 and #140, then #139 8b), and the #174 slice opening.

## 2026-11-27 (Claude Code, home, evening), #141 opened and built up to the rulings
- Slice opened (goal, done, test on the issue); mouse aim split to #175. Plan: docs/AI Outputs/Issue-141/.
- Built (tools only, no game code): Move Review page and helper server, tools/move_import.js with Kanto's patterns shared
  (byte-identical Kanto output), batch file 141, smoke-move-review.js (passes). 5 moves in the catalog, held from learnsets;
  Mimic, Taunt, Dragon Cheer wait for rulings. Six scenario rows; four harness counts updated. check.js green.
- Found: kanto_batch1.js --apply is stale and reverts retuned rings; reverted by hand, script now warns.
- Round R answered (6 MOVE-INTENT entries, one decision; a batch joins the learnsets when fully signed off, built in the
  server). Part D plan written. Launcher tools/Move Review.cmd added (tested: server up, page and API answer).
- Stopped at: Jess's walk through the page, Part D approval and its four open numbers (next session, clean context).

## 2026-11-28 (Claude Code, home), #141 Move Review page fixes
- Hyper Drill's save had wiped its pattern (dropdown slipped to "none"), dropping it from the catalog; restored. A move with
  a pattern no longer offers "none" and the server refuses clearing one.
- Built (tools only): grammar-driven dropdowns and number ranges, live arena preview of typed fields, pattern and options
  switches rebuilt in memory (POST /api/build) and previewed, Copy batch as JSON, every option per pattern listed, plain
  messages for multi without n/on and for patterns that give no effects (Taunt). smoke-move-review grew to cover them.
- Jess signed off 6 moves. Found: Rollout saved as skill (that is Fly), Mimic as self with power 1 (no damage lands);
  move-intent and ui-readers harness counts fail on Mimic's addition. Stopped at: Jess's answer on those two.

## 2026-11-29 (Claude Code, home), #141 Part D built
- Jess kept Rollout (flight placeholder until the Quick Attack and Aerial Ace move skill family) and Mimic; D3 dropped.
  Rulings: crit stages 10% each, cap 3; Dragon Cheer on the Gate; Taunt 2 s, cd 6, a ring around you; Mimic real moves
  only, 60 s. Decision 2026-11-29-141-part-d-rulings.
- Built test first: statusBonus statuses (D1), breaksGuard (D2), crit stage tracker and Dragon Cheer (D4), taunt status
  on wild foes and leaders (D5), mimic copy and turn-back (D6). Harnesses gained dmgVs and basePower; five mutants retargeted.
- Stopped at: Jess's feel test and Move Review sign-off of Dragon Cheer, Taunt and Mimic.

## 2026-11-29 (Claude Code, home), #141 closed: Part D signed off
- Jess signed off Dragon Cheer, Taunt and Mimic in chat (official sign-off; the page's Sign off clicks had not saved).
  Recorded straight in the batch file (status signed-off, inPools true) and batchReviewed in move-intent-scenarios.json.
- All 8 evolution moves are now in the learnsets (tools/export_learnsets.js rebake: 966 species, 186 moves).
- Checks: check.js passed, smoke-move-review passed, move_report shows 0 routed moves needing a batch review.
- Next: #140 (Link Cable, Shed Shell, evolution items), then #139 8b.

## 2026-11-29 (Claude Code, home), Move Review label fix, #140 opening and plan
- Move Review: sign-offs saved but the list kept saying "MOVE-INTENT entry"; the label now shows the review state first.
  smoke-move-review checks it on a move with an entry (red before the fix, green after).
- #140 opened: goal, done, test on the issue. Rulings: Pokemon Box Link replaces the Link Cable; 39 items sold (the spec
  list plus Pots, Teacups, Peat Block, Metal Alloy, Scrolls, all Sweets); mail sprites stand in for the 10 with none;
  Team Items tab, own block, counts on owned squares, 100k placeholder, all used up. #176 filed (pre-run held items).
- Tests written first (red): evo-items-harness (skipped in check.js until built), smoke-ui #140 checks. Grid sheet
  assets/items/pokesprite-inventory-grid.png. Stopped at: Jess's OK on the build plan; a new session builds.

## 2026-11-29 (Claude Code, home), #140 built
- Jess OK'd the build plan. Built A to E: mail cells in the sprite index; G.EvoItems (39 items, 100k placeholder, buy,
  count, clean) in js/systems/evo-items.js; save.evoItems on new and migrated saves; the Team Items tab's Evolution Items
  block with counts on the owned squares; a changelog line. VerticalCard and ItemCard gained an optional className.
- Tests: evo-items-harness green (KNOWN_STALE entry removed); smoke-ui #140 checks green after two test fixes (guest
  saves never reach localStorage; the evo bag is emptied before the older team item checks). smoke-ui stays at its 15 old fails.
- Stopped at: Jess's feel test of the Team Items tab; "Unremarkable Teacup" overlaps its card text.

## 2026-11-29 (Claude Code, home), #140 closed, two UI fixes
- Jess feel-tested the Team Items tab; #140 closed. Two fixes, each with a check written red first:
  a card name that wraps (Unremarkable Teacup) now pushes its description down (VerticalCard puts name and description
  in one column; smoke-ui check), and a selected uncaught species keeps its silhouette in the Team menu Pokedex tab
  (RoundPortrait gains a silhouette flag apart from its state; smoke-team-menu-keys check). Changelog fix lines added.
- Checks: check.js passed; smoke-ui at its 15 old fails (baseline run confirmed); smoke-team-menu-keys and
  smoke-upgrade-popup green. Stopped at: #139 8b, to open in a new session.

## 2026-11-29 (Claude Code, home), triage pass
- Triaged all 18 needs-triage issues on GitHub (no code). Ready, on Accepted: #100 #105 #158 #166 #170 #174 #175.
  Blocked, each with a comment naming the decision or issue it waits on: #74 #75 #93 #99 #101 #102 #107 #156 #165
  #171 #176. Label fixes: #156 got type feature, #175 kept only area:moves.
- Stopped at: #139 8b, still the next slice to open.

## 2026-11-29 (Claude Code, home), #139 8b opened, ruled and planned
- Opening (goal, done, test E1 to E12) agreed and posted on #139. Rulings D1 to D8 plus build 1a and 2b in decision
  2026-11-29-139-8b-evolve-rulings: every #140 item line in, greyed Evolve with a tooltip, an up arrow ready mark and a
  toast, confirm then an evolve sequence, a branch popup, Wurmple by uid, Nincada waits for #142, the ten regional-form
  lines have no route (spec section 1 fixed; section 6 gains the Evolve button block).
- Tests written first, red: docs/proposals/evolve-harness.js (KNOWN_STALE in check.js) and tools/smoke-evolve.js.
- Build plan approved. Stopped at: the build, for a fresh session.

## 2026-11-29 (Claude Code, home), #139 8b Evolve built
- Built parts A to E: tools/evolutions_data.js writes js/data/evolutions.js (423 species); G.Evolution (branches,
  isReady, evolve) in js/systems/evolution.js; G.Copies.setSpecies, G.EvoItems.spend; js/ui/menu-team-evolve.js (button
  and tooltip, green up arrow mark, branch popup, confirm, 2.5 s sequence); ready note on Level Up, candy and Shop toasts.
- Data rule refined: evolved-regional and region-only rows dropped (Cubone kept its level 28), Feebas keeps the Prism
  Scale trade (D1 b). Tests fixed where they were wrong (stats.js load, Hitmontop's 0, the smoke's XL candy). Both green.
- Stopped at: Jess's feel test of 8b; then friendship grilling and 8c.

## 2026-11-29 (Claude Code, home, late), 8b signed off; D9 abilities on evolve; #170 closed
- Jess feel-tested #139 8b: passes.
- D9 (decision 2026-11-29-139-8b-evolve-rulings): the ability slot survives evolving, as in mainline (checked against
  Bulbapedia, pasted by Jess). A stage without the slot shows slot 1, not marked hidden; a later stage shows it again.
  Built in G.Copies (shownAbilitySlot); evolve-harness D9 written first. Spec section 6 gains the rule. No repair.
- #170 closed: smoke-pause-menu runs to the end (null-safe ask read, raised base stats, toast rim read from tokens).
- DEVLOG rotated (2026-11-16 to 2026-11-21 to the archive). Stopped at: the friendship grilling, a new session.

## 2026-11-29 (home, Claude Code, night): #139 8c slice opening agreed
- Changed: wrote the 8c opening doc, decisions 2026-11-29-139-8c-opening-rulings and 2026-11-29-139-8c-feat-lines,
  spec section 6 (in-run feats, Alcremie 5 s, the #141 move line fixed), BALANCE (prices, feat numbers). Filed #178.
- Decided: time lines wait for #101; in-run flags and one ready popup join 8c; bag menu with an Items Bag; run-end
  screen shows the change; a black down arrow marks exhausted copies everywhere; one adapted rule per feat line.
- Broke: nothing. No game code touched. #178 still needs linking as a sub-issue of #128 (hook blocks gh api writes).
- Stopped at: the 8c build plan, next session.

## 2026-11-30 (home, Claude Code): #139 8c part 1 built (friendship and fatigue)
- Changed: G.Friendship (js/systems/friendship.js) settles friendship and fatigue at every solo run end, off-team copies
  recover; copies save w (fatigue) and q (caught-in ball: the throw's, Poke Ball for starters and Lost); evolutions.js
  regenerated with friendship thresholds; Evolve tooltip names the points to go; G.Debug.friendship for feel-tests.
- Tests: friendship-harness F1 to F6, F10, F11; evolve-harness F8; friendship-mutate 32/32; keep-sell check 12 updated.
- Decided: clamping lives only in the G.Copies setters (mutation run showed the duplicates were dead weight).
- Broke: nothing; check.js passes, four smokes pass, Jess feel-tested. Stopped at: the part 2 plan.

## 2026-11-30 (home, Claude Code): #139 8c part 2 built (fatigue items, Bag menu, Items Bag)
- Changed: G.FatigueItems (Moomoo Milk, Lava Cookie, Old Gateau; save.fatigueItems); the Bag button opens EXP Bag or
  Items Bag (menu-team-bag.js, two pockets on one input engine); the Items Bag is an inventory of fatigue and evolution
  items; an evolution item dropped on a Pokemon runs its Evolve (pressWithItem); Shop Fatigue Items heading; token
  color.rim.pocketItems replaces the Shop's hard-coded Items pocket rim.
- Decided (Jess): inventory bag, Shift takes 10 like candy, Items pocket rim, own Shop heading, evolution items usable.
- Tests: friendship-harness F7, friendship-mutate 48/48, smoke-evolve bag block. Broke: nothing; check.js passes.
- Feel-test: all good but the empty Items Bag's line clipped when wrapped (a row's line height); fixed.
  Rulings filed: decision 2026-11-30-139-8c-items-bag-rulings. Stopped at: the part 3 plan (bars, arrow, F9).

## 2026-11-30 (home, Claude Code): #139 8c part 3 built (hearts, fatigue bar, exhausted arrow)
- Changed: from the team-menu-v2 mockup, friendship as 8 binary hearts and the fatigue bar (new token color.statusSleep)
  with an 80% tick, both with tooltips; G.Friendship.isExhausted / copyIsExhausted; the round portrait's `exhausted`
  option puts the down arrow on every copy portrait (Team menu, Upgrade popup, TMs shop, HUD, pause menu); Bag reads Bags.
- Decided (Jess): binary hearts replace F9's threshold tick; shared tooltip look; Items Bag grid split to #179.
- Tests: friendship-harness F9, friendship-mutate 50/50, smoke-evolve and smoke-pause-menu blocks. Broke: nothing.
- Feel-test fixes: hearts red dark with an ink stroke spanning the deep end, marks shrunk to the corner, bottom deep end
  holds Moves and Evolve, fatigue bar bordered. Rulings: decision 2026-11-30-139-8c-part-3-display-rulings.
  Stopped at: part 3 feel test of the fixes, then the part 4 plan (F12, F13).

## 2026-11-30 (home), #139 8c part 4 built; part 5 split out
- Changed: G.EvoFlags (js/systems/evo-flags.js) tracks move, party and four feat flags in a run, saved on the copy (`z`);
  the generator emits `needs`; Inkay is OOR 30 alone; one ready toast per copy after a run. evolve-harness F12 F13,
  friendship-mutate 61/61, smoke-evolve part 4 block, check.js all pass. Filed #180 and #181 under #126.
- Decided: a quit keeps flags; the bench counts; Alcremie stubbed; toasts not a popup, after the catch toast; F14 to
  #181 (decisions 2026-11-30-139-8c-part-4-rulings, -part-5-split).
- Stopped at: Jess feel-tested part 4 and closed #139 and #161. Next: the #142 slice opening.

## 2026-11-30 (home), merge to main; #166 run telemetry built
- Merged feature/138-146 to main (Jess); #142, #143, #177, #178 dropped back to a later evolution branch. New branch
  feature/166-run-telemetry. Slice opened, plan written, checked by a trial plan-checker (18 findings, all real; #182
  builds the agent), revised, built: the run trace listens on G.SimBus under ?dev (light 10 s, heavy 60 s, ~22 event
  kinds, gym rows for both sides, end reason, payout); tools/telemetry-dashboard.js writes out/telemetry/dashboard.html;
  run-pace-summary.js retired; out/ no longer ignored. smoke-run-trace (3 runs, every event) passes; check.js passes.
- Open: #166 closes after Jess saves two real runs and we read the dashboard. A faint by a leader's move or a DoT tick has no attacker.

## 2026-11-30 (home, Claude Code, late): #166 read and closed
- Changed: faint rows carry byClass (a foeClass getter on WildEntity, Elite, UberElite, GymLeader; old gym bodies read
  gym leader); dashboard shows "Name (class)"; damage-by-minute holds an ended run at its end-of-run totals with a
  running column; a reroll emits card:offer (reroll: true). smoke-run-trace and elite-class-harness updated; pass.
- Read: run 3 (52 min, 8 gyms, fell to a wild Gengar): 239 PokeCoins/min, Silver piles up late, fire 88% of damage.
- Filed: #183 (keep both held items), #184 (dodge at Speed +6), #185 (HP at run level 100+, balance).
- Stopped at: #166 closed; the branch waits for Jess's merge.

## 2026-11-30 (home, Claude Code, night): #126 reshaped, behavior layer planned, plan-checker built
- Changed: #126 is a standing UI tracker; #61 closed; HUD-STYLE retires slice by slice; tools/ui-library.html deleted
  (ONBOARDING and HUD-STYLE point at tools/library/index.html). plan-checker agent built (Opus, writes its Check report).
- Decided: a shared behavior layer in js/ui/lib/behavior/ (split by reach, our cursor leads browser focus, ARIA on menus,
  controller later); first slice #186 moves Input, MenuCursor, Dialog with no behavior change. Four decision files.
- Checked: the 126a plan's check found 14 issues, all verified (one was my wrong claim about askFlow), all folded in.
- Stopped at: #186's plan awaits Jess's go. No game code touched.

## 2026-12-01 (home), #28 skill adopted; #129 run 1 (combat loop)
- Changed: .claude/skills/improve-codebase-architecture (adapted: Markdown report, scope groups fanned out to the
  read-only architecture-scout agent on Sonnet, cheap Design It Twice, ends at issue filing). Report:
  docs/AI Outputs/Issue-129/Combat Loop Architecture Review.md (18 candidates, every citation checked).
- Decided (Jess): one area per run, Leader AI its own run, presentation out; grilling waits for pickup; candidates are
  own issues (#187 to #202, ready), O and P a comment on #46; #203 suspected HUD bug, #204 cleanup. #28 closed.
- Stopped: branch feature/129-architecture-review, to merge back into feature/126-ui-work-2 before #186.

## 2026-12-01 (home, Claude Code): #186 (126a) behavior layer move built
- Changed: js/ui/lib/behavior/ (input.js, menu-cursor.js, dialog.js; G.Lib.Input, MenuCursor, Dialog); hud-kit.js,
  menu-window-kit.js and G.UI.ask only pass them on (the kit wraps create with CURSOR_ROOM, tooltip and cornersIf).
- Tests: check.js behavior guard (no looks in the folder, the moved code gone from its old homes; bites on HEAD~);
  smoke-ui askFlow adds the mouse-mode ask and the identity check. Six smokes pass; smoke-ui only its 16 known.
- Raised: a script smoke runner with a known-failures baseline would replace most harness-runner spawns (~19k tokens).
- Stopped at: #186 closed (Jess's feel test passed). #182 stays open: plan-checker has not had its real run yet.

## 2026-12-01 (home, Claude Code): #205 smoke runner
- Changed: tools/run-smokes.js (names or the menus group; one line per smoke, NEW failures in full, known ones counted,
  stale baseline entries reported, logs in the OS temp folder, exit 1 on NEW or crash); tools/smoke-known-failures.json
  holds smoke-ui's 16. harness-runner now diagnoses only.
- Found: smokes run beside check.js fail with ERR_NO_BUFFER_SPACE (two NEW console-error lines); alone they pass.

## 2026-12-01 (home, Claude Code): session end
- Closed: #186 (Jess's feel test passed), #205. #182 stays open for plan-checker's first real run (next #126 plan).
- Decided: a branch per slice merged back with --no-ff, "Merge #N: title" (CLAUDE.md Git; decision
  2026-12-01-branch-per-slice-no-ff-merge). Jess set merge.ff false and pull.ff only here.
- Stopped at: next #126 slice not opened; it starts on its own branch.

## 2026-12-01 (home, Claude Code): #206 opened, session end
- Opened #206 (126b, Main Menu rows and region picker onto Preact and MenuCursor) on feature/206-main-menu-preact;
  plan checked by plan-checker (first real run; a steered run was stopped, the neutral one found 14 points, folded in).
- Decided: Main Menu keys match the other menus (no wrap, mouse rule, WASD in the picker); Spanish goes as we touch it
  (strings, comments, unclear names), Spanish retired as a language (#207); GEN_NAMES later (#208). #182 closed.
- plan-checker now gets the plan path, issue number and verbatim issue body, no hints. Stopped at: the #206 build.

## 2026-12-01 (home, Claude Code): #206 built and closed
- Built #206: Main Menu rows and region cards are Preact pieces on two G.Lib.MenuCursors; English strings, 15
  Main-Menu-only lang-en.js entries removed, 8 dev.html row buttons gone. regionFlow +5 checks; menus group green.
- Found in the build: by centre Left jumped to Play (its wider left margin). Jess: Left and Right do nothing, as before;
  rows carry data-cursor-anchor="right" (plan updated). Jess's feel test passed; #206 closed.
- Decided: the lead session plans and builds on Opus (memory). Stopped at: the --no-ff merge into feature/126-ui-work-2.

## 2026-12-01 (home, Claude Code): #102 tooltips opened, board built, plan approved
- Changed: GitHub cleanup (#160 closed as a duplicate, stale status labels off 70 closed issues, type labels, #29 to
  Accepted). Board: Tooltip page gets a live Placement tab (Base UI placement and timing, tunable) and the move badge.
  Plan for #102 written, checked (16 findings folded in) and approved. Filed #209 to #212.
- Decided: tooltips modelled on Base UI (top, flip, across, slide; 400 ms delay as a 0 to 2 s slider; 600 ms warm
  window; arrow; animation; the box takes the pointer; one component that grows into #158); look approved; touch and
  mobile not supported (#72 closed).
- Broke: nothing; no game code touched. Stopped at: #102 build, next session.

## 2026-12-01 (home, Claude Code): #102 tooltips built and closed
- Built #102: G.Lib.TooltipLayer (behavior: Base UI placement, 0.4 s delay, 600 ms warm window, leave rule, Esc,
  data-tip) and G.Lib.Tooltip (board look); every caller loses its place and variant; the old sheet's .sh-detail
  popup became moveTipOf; Tooltip Delay is a 0 to 2 s slider, a saved 1 s moves to 0.4 s once; title tips to data-tip,
  5 lang-en entries gone; touched files' Spanish comments in English. Tests: tools/smoke-tooltip-checks.js shared.
- Beyond the plan: hideTooltip(anchor) closes only that anchor's (the cursor cancelled a waiting mouse tooltip).
- Found: most smoke failures were the tests, not the game; smoke-ui is 3,430 lines and far too slow: #213 filed,
  #102's own checks trimmed (one tooltipFlow, no small-window reruns). Jess's feel test passed; #102 closed.

## 2026-12-01 (home, Claude Code): #213 smoke rebuild opened, runner built, 10 smokes migrated
- Changed: #213 widened to the whole smoke system. tools/run-smokes.js is the new runner (one Chromium, a fresh context
  per test, 6 lanes, files served from memory, --failed, look tests with a contact sheet) with its self-test; the old
  runner is tools/run-old-smokes.js. 62 tests replace 10 old smokes (27 s); berry slot buying moved to items-f3d3-harness.
- Decided: the four rules, tests only test game functionality, no known failures (decision 2026-12-01-213-smoke-tests-
  four-rules); smoke-newcombat and smoke-move-review deleted; no plan-checker on small or tools-only plans.
- Fixed: dev.html preloads the game font over http only (the file:// CORS error on every boot). Stopped at: run-trace.

## 2026-12-01 (home, Claude Code): #213 run-trace and pause-inventory migrated
- Changed: smoke-pause-inventory became 17 tests in tools/smokes/pause-inventory/ (shared steps in
  lib/pause-inventory.js); smoke-run-trace became 3 tests in tools/smokes/dev-gate/. Tests can now boot without ?dev
  (devTools: false, read by lib/boot.js). 82 tests green in 32 s; both old files deleted, ledger filled.
- Decided (Jess): run-trace keeps only the shipped-game checks (boost off by default, no trace and no boost switch
  without ?dev); the trace, the dashboard and the boost switch are dev tooling, 41 checks deleted for review.
- Broke: nothing. Stopped at: evolve.

## 2026-12-01 (home, Claude Code): #213 evolve migrated
- Changed: smoke-evolve became 16 tests: 11 in tools/smokes/evolve/ (lib/evolve.js), 5 Bags, hearts and fatigue ones
  in team-menu/. setTeam takes level, fatigue and friendship and returns uids. Ledger: 45 kept, 5 rewritten, 2 folded.
- Fixed: the Tangela test waits for evo:ready before quitting (flags settle on a frame); the runner ignores requests
  the page cancels (net::ERR_ABORTED, a false team/faint-swap failure). 99 tests green in 37 s.
- Seen once in four full runs: status-fx/enemy-status-places drew freeze and trap off their spot. Stopped at: hud-overlay.

## 2026-12-01 (home, Claude Code): #213 hud-overlay migrated
- Changed: smoke-hud-overlay became 33 tests in tools/smokes/hud/ (boss, player, roster, map, dps, elite; lib/hud.js).
  The runner takes a viewport per test: the HUD tests run at 1920 x 1080, where HUD-STYLE measures its fixed sizes.
  Ledger: 138 kept, 6 rewritten, 4 folded, 8 deleted. 132 tests green in about 53 s.
- Deleted for review: the G.Debug.hudOverlay toggle (dev tool), the kit-file overlap check, and the opt-in --built
  index.html checks (proposed as a post-build check in tools/build.js). Broke: nothing. Stopped at: pause-menu.

## 2026-12-01 (home, Claude Code): #213 pause-menu migrated
- Changed: smoke-pause-menu became 56 tests (pause/, pause-detail/, run-info/, end-run/, run-review/, ev-screen/,
  toast/; libs pause-menu, pause-detail, run-info, end-run, ev-screen). Ledger: 173 kept, 21 rewritten, 9 folded, 2
  deleted (the move list scroll-hide that never ran, the old Team sheet). 188 tests green in about 78 s, three runs.
- Test plumbing: tapKey holds a key two frames (menus read G.Input.tap once a frame); openPauseMenu waits for the
  slide-in to end; hoverTooltip lets scrollIntoView's scroll land first. Fixed flakes: hud/boss/heal-grows-fill
  (raced the half-bar draw, hits and Life Orb), pause-inventory/click-give-swaps (dragged mid-slide). Stopped at: ui.

## 2026-12-01 (home, Claude Code, late): #213 ui migrated, last old smoke gone
- Changed: smoke-ui became 120 tests (moves/, move-shop/, main-menu/, region/, login/, onboarding/, catch/, shop/,
  inventory/, ask/, tooltips/; new libs move-shop, main-menu, first-launch, shop-balls, shop-tms, inventory, ask).
  Ledger: 154 kept, 18 rewritten, 10 folded, 4 deleted (rows 11 and 12 the old pause sheet, 68 G.Debug.catchMath,
  166 the input-module wiring). Its 16 known failures were the old check's fault except the catch window.
- Removed: tools/smoke-ui.js, tools/run-old-smokes.js, tools/smoke-known-failures.json. smoke-tooltip-checks.js is
  now tools/smokes/lib/tooltip-checks.js. setTeam marks its members owned (the Pokedex card hid moves otherwise).
- Suite: 307 / 308 in about 110 s. Red: catch/window-look, a real 2 px bug (panel.clean's 1 px border sits inside
  the 424 px window, so 18 px under the belts, not 20). Stopped at: Jess's call on that fix.

## 2026-12-01 (home, Claude Code, session end): #213 catch window ruled; Quick catch-up
- Decided (Jess): the catch window keeps its 1 px border inside; catch/window-look measures the outer edge, 308 / 308
  green. Jess approved the ledger deletes.
- Wrote amazon-quick-catch-up.md (the 2026-11-22 to 12-01 work and #213 in detail) for Quick's next session; STATE and
  TODO point to it. Stopped at: #213's harness and check.js review, next session on Quick.

## 2026-12-02 (work, Quick): #213 review, laptop timing fixes, the retune test, harness rewrites
- Reviewed check.js and all 74 harnesses against the four rules (ledger). Fixed two checks that could not fail
  (move-riders String Shot sat behind a comment; status-sliceE1 rebind). KNOWN_STALE removed.
- Laptop (weak AMD GPU, 4 lanes) turned timing tests red: status-fx, shake-off-bar, moves-popup-rows, the team swap
  tests, pause opening and closing, weather-change, ask-answered-no now wait on the game, not wall time. 307 / 307.
- Decided (Jess): looks run on the home machine only (tools/cache/smokes-machine.json); the retune test (relations
  first, never a number a retune would change). Engineering calls on the 20 review questions are in the ledger.
- check.js: lint errors and format drift now fail; dropped move_parity, gym_colors, library_doc_colours, dashboard.
  Deleted catchup, hooks, debug-movechecker harnesses. Applied rewrites to about 60 harnesses (about 110 mutants cut).
- NOT RUN: the harness rewrites and the last check.js edit. No js/ game code changed all session.
  Stopped at: run check.js, the risky harnesses and every mutate file (STATE START HERE).

## 2026-12-02 (home, Claude Code): #213 rewrites run, mutation pass, CLAUDE.md trim
- CLAUDE.md trimmed (repeats and who-and-when tags out); the old "Spanish messages stay G.T() keys" line removed, and
  the 2026-10-21 dialogs decision notes the 2026-12-01 Spanish decision supersedes it. Memory files trimmed to match.
- check.js: one red, player-entity compared the DODGE getter by identity (a new object each read); now by value.
  team-harness reads SWAP_LOCK and SWAP_IFRAME (retune test). Mutation pass: 7 MISSED, 22 STALE; 8 removed, 21
  refreshed, all 41 scripts clean. New unchecked behaviors listed on #110; redundant move-sim branches on #204.
- Filed #215 (mutation pass is 9 min, leader-ai 424 s). Stopped at: Jess running run-smokes.js.

## 2026-12-03 (work, Quick): #213 closed
- run-smokes 307 / 307 twice (laptop, 4 lanes, 273.2 s, slowest 9.0 s; the look test skipped here). --failed
  self-test green; check-runner.js now prints only failures. TEST-FIRST names the new runner.
- Close comment posted on #213 (comment 7378153372: end-goal results, 82 smoke deletes
  plus 3 harnesses and 4 check.js steps with reasons, bugs found). Jess reviewed the deletes and closed #213.
- Filed #216 (post-build check for the built index.html, replacing hud-overlay 152 to 154). No game code changed.
  Stopped at: the --no-ff merge into feature/126-ui-work-2, then #209 toasts.

## 2026-12-03 (work, Quick): #209 toasts opened, board Toast page approved
- Read Base UI's toast docs and source (store.ts, ToastRoot, ToastProvider, ToastPositioner). Decision
  2026-12-03-209-toasts-replicate-base-ui: Base UI's behavior, our look, interactive, 5000 ms, bottom left, anchored
  refusals 1500 ms. Opening agreed and posted on #209. Reference: docs/AI Outputs/Issue-209/.
- Board: tools/library toast-draft.js and .css (Look and Live tabs); placeTooltip takes an optional behaviour.
- Blast Radius written (coding-principles plan check): 2 new files, ~10 refusal sites change, ~10 smokes move to one
  reader. No js/ game code changed; check.js not run. Stopped at: Jess's two decisions, then the build plan (home).

## 2026-12-04 (work, Quick): #209 build plan, run HUD layout ruled
- Board: Full Screen Mockups replaces the Basic Editor stub; In Run - Active has six tabs (today, roster right,
  compact row, column, full on demand, roster top left with a selectable DPS place). HUD comparables research saved.
- Decided: the run HUD corners layout (#218 filed); toasts bottom left everywhere; no swipe, any stop holds them;
  anchored refusals keep a caller's time; English-only toast box, no F6, focus by a click. Five decision files.
- #209 build plan written, checked twice by a fresh plan-checker (Check.md, Recheck.md), now revision 4.
- No js/ game code changed (tools/library only); check.js and format not run here. Stopped at: Jess's approval of
  plan revision 4, then the build with tests first.

## 2026-12-04 (work, Quick): #209 toasts built
- Built plan parts A to L, tests first: G.Lib.ToastStore (26-test harness, 12/12 mutants caught), ToastLayer, Toast;
  any stop of the run holds toasts; refusals sit by their button (MenuCursor.refuse); three Spanish toast lines English.
- Decided: anchored toasts run on under the stack's pause, close then remove; smoke timing judged at home (2 files).
- Broke and fixed: an unbound clearTimeout, markup in a behavior file, a hover before slide-in, frame-averaged timing.
  Split ball-sell (4 tests) and ball-arrows-reach-all (2). check.js all passed; toast 19/19; full suite 326/328.
- Jess feel-tested. Stopped at: commit, the #209 close comment and close, the --no-ff merge into feature/126-ui-work-2.

## 2026-12-04 evening (work, Quick): UI issue review, pixelfx move visuals (#220)
- Catch-up: #209 merged and pushed. Reviewed the 25 open area:ui issues. #105 is already built (G.UI.ask draws
  modal.dialog); the old yellow ask Jess still sees is the item choice (#scr-item), which has no issue yet.
- Talked pixelfx (MIT): upgrade the vfx.js move effects, ported top-down, sized from the hitbox fields, rebaked on
  an upgrade pick, canvas sized by measuring with a kept pivot. Jess filed #220 with the porting rules.
- No js/ or tools/ change; check.js not run. Stopped at: picking #218, the #220 lab, or #219.

## 2026-12-05 early (home, Claude Code): tracker cleanup, folder audit
- Tracker: #95 unblocked (#97 closed, perksHp gone). #105 rescoped (Jess) as the umbrella for choice screens that
  bypass G.UI.ask; filed #221 item choice and #222 bond pick under it. #126 sub-issues and list fixed.
- Folder audit written (docs/AI Outputs/Repo-Structure). Removed ohmyposh transfer/, landing-skills/, quick skills/,
  art_test_mockups/ (Jess ran the git rm; the hook blocks it), the empty _delete_/ and ignored local leftovers.
- Decided: out/telemetry/ stays (decision 2026-11-30-166-telemetry-rulings). No game code; check.js not run.
- Stopped at: Jess's picks on the audit findings; DEVLOG is past 40 KB and wants a rotation.
