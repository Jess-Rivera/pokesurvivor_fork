# #213 check ledger

**Closed 2026-12-03.** Jess reviewed the deletes table in the close comment on #213 (comment 7378153372) and
closed it. The hud-overlay 152 to 154 (`--built`) deletes are replaced by #216.

Every check in the old smokes, the harnesses and check.js, judged against the four rules (#213 body). Verdicts: **keep** (moved as it is), **rewrite** (moved, reshaped), **fold** (covered by another test or by the runner, named), **delete** (reason against the rules). Filled per area as it migrates; Jess reviews the deletes at the close. `[x]` marks a value the message builds at run time. Generated from the code on 2026-12-01, then filled by hand.

## Progress

| Smoke | Lines | Checks | Status |
|---|---|---|---|
| `smoke-berry-slots.js` | 173 | 15 | done: 7 kept, 4 rewritten, 2 folded, 2 deleted |
| `smoke-catch-detail.js` | 199 | 19 | done: 16 kept, 2 rewritten, 1 folded, 0 deleted |
| `smoke-evolve.js` | 500 | 52 | done: 45 kept, 5 rewritten, 2 folded, 0 deleted |
| `smoke-gym.js` | 238 | 15 | done: 9 kept, 3 rewritten, 3 folded, 0 deleted |
| `smoke-hud-overlay.js` | 1471 | 156 | done: 138 kept, 6 rewritten, 4 folded, 8 deleted |
| `smoke-keep-sell.js` | 335 | 42 | done: 38 kept, 1 rewritten, 3 folded, 0 deleted |
| `smoke-leader-overlay.js` | 140 | 8 | done: 1 kept, 3 rewritten, 2 folded, 2 deleted |
| `smoke-move-review.js` | 326 | 23 | done: 0 kept, 0 rewritten, 0 folded, 23 deleted |
| `smoke-newcombat.js` | 661 | 44 | deleted whole (Jess, 2026-12-01) |
| `smoke-pause-inventory.js` | 486 | 57 | done: 45 kept, 5 rewritten, 7 folded, 0 deleted |
| `smoke-pause-menu.js` | 1754 | 205 | done: 173 kept, 21 rewritten, 9 folded, 2 deleted |
| `smoke-pause.js` | 123 | 13 | done: 3 kept, 8 rewritten, 2 folded, 0 deleted |
| `smoke-run-trace.js` | 470 | 46 | done: 3 kept, 1 rewritten, 1 folded, 41 deleted |
| `smoke-status-fx.js` | 291 | 18 | done: 15 kept, 2 rewritten, 1 folded, 0 deleted |
| `smoke-team-menu-keys.js` | 135 | 8 | done: 3 kept, 4 rewritten, 1 folded, 0 deleted |
| `smoke-team.js` | 334 | 35 | done: 32 kept, 2 rewritten, 1 folded, 0 deleted |
| `smoke-ui.js` | 3431 | 186 | done: 154 kept, 18 rewritten, 10 folded, 4 deleted |
| `smoke-upgrade-popup.js` | 316 | 34 | done: 28 kept, 5 rewritten, 1 folded, 0 deleted |
| **Total** | | **976** | |

## Harnesses (stay in docs/, run by check.js)

Reviewed whole per file against the four rules; any check cut is named in the notes. Reviewed 2026-12-02 (Quick,
read-only): 18 keep, 52 rewrite, 4 delete; on 2026-12-02 debug-registry moved to keep, the other 3 deletes were done, and the rewrites are being applied (see the questions below). Nothing is applied yet; rewrites and deletes wait on the questions below and
need node to verify. The most common rewrite is cutting pass lines and section headers so a clean run prints one line.

| Harness | Lines | Verdict | Notes |
|---|---|---|---|
| `docs/proposals/ball-sprites-harness.js` | 61 | keep | Guards the generated ball centreShift table: whole pixels, under half a frame, tilt frames keep x 0, valid animation frames. |
| `docs/proposals/boss-owner-harness.js` | 582 | rewrite | Guards the wild-body leader brain (tells, forms, reach, pacing, riders, utility pick). line 78: Brock loop 1 cards damage 6, count 2... (cut: card/stack count); lines 79, 80: pilot set and loop 1 set ids (cut: pins data); line 385: the overlay record marks one pick (cut: rule 3, ?dev overlay); line 327: the new path is the only path, no flag (cut: wiring); line 439 section 12 guards, source greps for kind, BY_ID, addStack, weight (cut: rule 3, code text). Prints pass lines (17 section lines). mutate: yes |
| `docs/proposals/boss-split-harness.js` | 94 | rewrite | lines ~39-43, section 1 (cut: rule 3, module, dev.html order, NEED). lines ~45-49, section 2 prototype and source greps (cut: layout). line ~62: "gym-arena.js spawns through G.Boss.make only" (cut: grep). line ~74: "a wild enemy updates with no brain" (cut: rule 1). Keep sections 3 to 5. Prints pass lines. mutate: yes |
| `docs/proposals/candy-harness.js` | 203 | keep | Exp Candy: all-Common floor vs the pokeapi median, growth curves, levels, bag, give, give until, Level Up, handfuls, save migrate and sanitize. Section 6 (lines 195 to 199, gym candy table validator): see open questions. Prints pass lines (lines 65, 75, 111, 126, 170, 191, 200). mutate: yes |
| `docs/proposals/catchup-harness.js` | 61 | delete (done 2026-12-02) | Rule 3: it tests tools/catchup.js, a dev tool. |
| `docs/proposals/debug-movechecker-harness.js` | 168 | delete (done 2026-12-02) | Tests G.Debug.movechecker and newcombat, a G.Debug dev tool (rule 3). Its mutate file deleted with it. |
| `docs/proposals/debug-registry-harness.js` | 104 | keep | was delete. It is the guard decision 2026-11-14-debug-split-files-stay-out-of-need relies on (the split files stay out of NEED because this checks them), and its check (3) is shipped behavior: without ?dev every debug command does nothing. A guard rail like check.js 2b and 2c (2026-12-02). |
| `docs/proposals/dps-history-harness.js` | 117 | keep | Guards DPS history buckets, 5 s average, swap credit, sparkline window, totalDamage and fieldSeconds (feeds the HUD DPS panel and Run Stats). |
| `docs/proposals/drops-harness.js` | 168 | rewrite | Prints pass lines (7 summary lines). Lines 125 to 126 "... places a drop outside G.Drops" (cut: rule 3, source grep of wiring). |
| `docs/proposals/elite-class-harness.js` | 170 | rewrite | Line 61 "G.Enemy names the wild base class", line 66 "Elite overrides only its mods", line 67 "the spawner builds the Elite class" (source grep), line 69 "the wild class has no elite branch left" (cut all: rule 3, code layout). Line 153 "Roar slides a wild entity" (reshape: rule 2, kx !== 0 only says something changed; give the exact push). mutate: yes |
| `docs/proposals/elites-harness.js` | 104 | rewrite | line ~98: "update errors" / "elite ran as chase/ranged/..." (cut or reshape: rule 1, only checks no error thrown; the leaving-unit check on the same line stays). line ~48: section 3 HP model mostly prints and only asserts the min multiplier (reshape: exact hand-derived HP at 2 or 3 times). line ~42: section 2 prints sample species. Prints pass lines. |
| `docs/proposals/evo-items-harness.js` | 119 | keep | Guards evolution items checked against the pokeapi CSVs, the table, buying, and save migrate/sanitize round trip. Prints pass lines. |
| `docs/proposals/evolve-harness.js` | 626 | rewrite | Guards evolve routes, item spending, branch picks, flags, ready toast. Cuts: line 592 block, F12 source grep of game.js endRun for G.EvoFlags.settle (cut or reshape to a behavior test: rule 3, wiring grep); line 305 Wurmple split 40 to 60% over 400 uids (reshape: rule 2, statistical, check stability only or name fixed uids). Prints pass lines (about 12 section lines). mutate: no own file (friendship-mutate.js drives it via FRIEND_*) |
| `docs/proposals/friendship-harness.js` | 455 | rewrite | Prints a section line for F1 to F11 on a clean run (lines 130 to 447), so cut those. The checks themselves (settleRun formula, fatigue rates, rest drop, balls, defaults, fatigue items, exhausted at 80%) carry actual vs expected and keep. Prints pass lines. mutate: yes |
| `docs/proposals/ground-items-harness.js` | 122 | rewrite | line ~91: "7 bag berries, got N" (cut: rule 2, a list length that changes when a bag berry is added). The rest guards the ground-item table, weighted roll, heals, stages, guards, Pinap drop bonus, berry bag and chips. Prints pass lines. Two sections are both numbered "7". |
| `docs/proposals/gym-harness.js` | 324 | keep | Guards gym authoring validation, 4:00 gate, leader damage and card folds, schedule, stage ladders, lineup, card pool per loop, defs, sim events, gym toasts. Section lines go through a muted console.log (line 31), so a clean run prints one line. See open question on debugLoop/debugEsc. mutate: no |
| `docs/proposals/gym-leader-harness.js` | 686 | rewrite | line 398: heal and stabFor are inherited (cut: rule 3, layout); line 550: Brock and Misty are switched on, nothing else (cut: list changes when a gym is added); lines 548, 552, 554: Misty hpMult 25, Brock hpMult 16/12, Brock restriction set (cut: pins tuning data); line 645: Brock loop 1 set by hand (cut, pins data); line 278: sleep rolls 1 to 3 s, 20 random tries (reshape: Math.random low then high); line 347: the tell fires a move, casts >= 1 (reshape: rule 2, name the move). Prints pass lines: no. mutate: yes |
| `docs/proposals/gym-reward-harness.js` | 66 | rewrite | line ~53: "a gym win reports no progress event now" (cut: rule 3, absence of removed code). line ~57: "gym:badge payload is not plain data" (cut: rule 3 if it only matters for co-op). line ~55: coins "< 10" (reshape: exact count). Guards the gate, arena, win and badge package. Prints a summary line. |
| `docs/proposals/gyms-only-harness.js` | 170 | rewrite | Prints pass lines. Section 1 lines 49 to 54 (module registered, files deleted, NEED, dev.html order) and section 2 lines 65 to 77 (search guard and db.js grep) (cut: rule 3, layout). Line 86 "the other lists are intact (A.length > 20, weeklies === 4)" (cut: rule 2, incidental count). Line 133 regex on events.js pool (reshape: rule 3, test the pool itself). mutate: yes |
| `docs/proposals/hit-parity-harness.js` | 807 | rewrite | Guards hit damage numbers (you on wild/Elite, leader on you, contact, shots, hazards, DoT, Mimic). Cuts: line 739 section 8 "slice 4a structure", the source-text greps on applyHit, takeHit, combat.js, hazards.js, status.js and enemy.js, plus the prototype-ownership checks (cut: rule 3, wiring); keep its applyDamage stab checks (they test math). Prints pass lines (9 section lines). mutate: yes |
| `docs/proposals/hooks-harness.js` | 187 | delete (done 2026-12-02) | rule 3: it tests only the .claude/hooks scripts, which Jess ruled dev tooling on 2026-12-01. AGENT-RULES-REFERENCE no longer names it. |
| `docs/proposals/input-keys-harness.js` | 45 | keep | Guards that text fields keep Tab, Space and arrows while the game blocks them elsewhere, and that Tab still counts for cycle_next. mutate: yes |
| `docs/proposals/item-batch1-harness.js` | 122 | rewrite | line ~97: "starf names the stat it raised" (reshape: rule 4, 40 random tries; set Math.random low then high). line ~60: rock and chest hp read from world.js by regex (reshape: get hp from loaded data, not a source grep). Prints pass lines. |
| `docs/proposals/items-f1-harness.js` | 155 | rewrite | Prints pass lines. Lines 29 to 30 "counts 70/45" and "run tier count 25" (cut: rule 2, the item list length changes when content is added). Lines 72 to 77 (200 to 2000 random rolls) (reshape: rule 2, fix Math.random low then high, as in the precedent). The 18 Stones and 18 type items keep (18 types is fixed). |
| `docs/proposals/items-f3d2-harness.js` | 136 | keep | Guards new save starters, old save migration, once-only unlock, cleanLoadout (slot cap, one Stone, no dupes, unknown or locked), sanitize, Inventory equip rules. Prints pass lines (section headers). |
| `docs/proposals/items-f3d3-harness.js` | 76 | keep | Guards Shop prices, buyTeamItem, buySlot order and charges, loadout cap and buyBerrySlot, with hand-written prices. Prints pass lines. |
| `docs/proposals/keep-sell-harness.js` | 287 | rewrite | Guards keep/sell of catches with a full box: placement, held copies, UUIDs, auto-sell on load, cleanup. Cut section pass lines 67, 75, 89, 100, 135, 146, 166, 199, 222, 231, 245, 267, 282. Final line "all passed" carries no count. prints pass lines. mutate: no |
| `docs/proposals/leader-ai-harness.js` | 3228 | rewrite | About 30 cuts, mostly rule 3. Main ones: 2825-2866 all seven 16h checks of the dev decision trace (cut: rule 3, dev tool). 2286-2289 15k overlay status, plan lines and window bars (cut: rule 3, dev overlay). 3150 "17h: the overlay shows the chosen plan's noise" (cut: rule 3). 1255/1256/1258 G.Game.startRun/endRun and the memory module greps, 1720-1722 12g, 1759/1761 13a, 1917 13h, 2056 14l, 2233 15i, 3142 17g arena (cut: rule 3, source-text wiring greps). More in the next row. mutate: yes Still the same file, more cuts. "Something is gone" checks: 906 pacing gone, 1755 no Caster, 1767 13b, 1918 13h Decider holds it, 2234 15i old stance, 2646/2647 16e old swap choice and settings gone (cut: rule 3, code layout). 3003 "17: every G.LeaderSettings name is the same object on G.LeaderAI" (cut: layout). 210-212 the controller answers seven calls, one controller per team, not IDLE (cut: wiring). 3135 "the planner names the eleven tags" (cut: list length changes when content is added). Clean run prints one line: yes, no pass lines. |
| `docs/proposals/leader-cast-gate-harness.js` | 272 | rewrite | line 266: "the leader's SimPass and its due step are found" (cut: rule 3, a source-text grep). line 267: "the leader's due step measures no reach of its own; it asks your gate" (cut: rule 3, a grep of how the file is wired; the 10 frame scenarios already test the behaviour). line 268: "your cast gate is one check the sim exposes" (cut: rule 1, typeof function). mutate: yes |
| `docs/proposals/leader-items-harness.js` | 253 | rewrite | line 152: "the 3+ rule is 3" (cut: rule 1, a constant pinned; the 3 vs 2 mon cases test it). line 168: "and the dev warning says so", lines 169 and 170: teamItemWarn cases (cut: rule 3, the gyms.js comment calls it "a dev warning, never a block"). line 249: "Q6: Misty authors none of them" (cut: pins authored content). Lines 241 to 248 validator: see open questions. mutate: yes |
| `docs/proposals/leader-slots-harness.js` | 328 | rewrite | Guards leader slot groups, bonds, tells, switch sound, bond validation. line 323: "sense reads no gym rule" (cut: rule 3, a source-text grep of G.Boss.sense.toString(), code layout). The retired pick section (line 222 comment) is already gone. Clean output. mutate: yes |
| `docs/proposals/leader-stats-harness.js` | 524 | rewrite | Guards leader HP, attack factor, defense, profile, cards, items, restrictions, enrage, validator. line 405: Misty authors exact restrictions JSON (cut: pins her data, contradicts the relations section below it). line 26: LS_HUD maps js/ui/hud.js, which is never loaded (cut the dead entry). Prints pass lines: no. mutate: yes |
| `docs/proposals/leader-team-harness.js` | 244 | rewrite | line 159: "the gym's cards are on the shared store once (Zinc 3 = +15%)" (reshape: the shared store is the point; drop the exact Zinc 3 stack Misty authors, or use a fixture card). lines 139, 160 and 239: hpMult 25 / 19 "authored" (see open questions). line 240: "Misty validates" (see the validator question). mutate: yes |
| `docs/proposals/learnset-harness.js` | 66 | rewrite | line ~33: "the pool is cached" (cut: rule 3, an implementation detail). line ~47: "the Kanto hold is gone" (cut: rule 3, absence of removed code). line ~42 loads tools/move_import.js heldIds (see questions). The rest guards real learnsets, top-up to 4, every live move has a learner, TMs. |
| `docs/proposals/lost-pokemon-harness.js` | 208 | keep | Lost Pokemon pool rebuilt from pokeapi, recruit odds by star, nature held to settle, hover vs walker, liquid spawn spots, English lines. Prints only failures, one line when clean. mutate: yes |
| `docs/proposals/mosaic-harness.js` | 97 | keep | Guards the mosaic background: start and stop free the context, one instance, no-WebGL fallback, bursts, static and reduced motion, frame cap. Prints pass lines. |
| `docs/proposals/move-emit-harness.js` | 288 | rewrite | Checks sound (Meteor Mash, Toxic Spikes, Discharge, trails, Spikes cap, Gust, Will-O-Wisp, schedule, termination bursts). Cut section pass lines 99, 117, 135, 149, 161, 178, 192, 206, 214, 229, 238, 284. prints pass lines. mutate: yes |
| `docs/proposals/move-geom-harness.js` | 104 | keep | Guards segDist2, shapeOf (grow, lens, caps), contains for each shape family, ring timing, and that boundsOf never under-covers. |
| `docs/proposals/move-intent-harness.js` | 142 | rewrite | Prints an extra line on a clean run (line 139, ran, pending and blocked). Line 46 "every resolved move but the retired Hail is routed (185)" (reshape: rule 2, incidental count). Line 126 "source ... is a real MOVE-INTENT entry" (cut: rule 3, doc cross-reference). The scenario checks keep. |
| `docs/proposals/move-motion-harness.js` | 276 | rewrite | Checks sound (Quick Attack dash, bone returns, knockback, walls, i-frames, roots, confusion, determinism). Cut section pass lines 114, 137, 156, 195, 207, 260, 266, 272. prints pass lines. mutate: yes |
| `docs/proposals/move-persist-harness.js` | 230 | rewrite | line 144: "the sweep case is real" (cut: rule 1, arithmetic on constants, cannot fail; keep it as a comment). lines 214 to 219 I2 deep-freeze: see open questions. Prints pass lines (a summary per section, lines 111, 126, 154, 168, 174, 189, 200, 209, 220, 227). mutate: yes |
| `docs/proposals/move-plain-harness.js` | 213 | rewrite | line 42: "the 20 moves of slice 4r all exist" (reshape: keep "exist", drop ALL.length === 20, which is the file's own list and cannot fail). line 84: "casts ... without throwing" (cut: rule 1, a no-error check; line 86 and section 2 test the casts). lines 185 to 188 Bug Bite stub: see open questions. No mutate file (by design, the header says no new runtime logic). |
| `docs/proposals/move-riders-harness.js` | 214 | rewrite | line 127: the String Shot -2 check is inside a `//` comment, so it never runs (reshape: put it back on its own line, see bugs). lines 119 to 123 retired fields (3b): see open questions. Prints pass lines (section summaries, lines 59 to 211). mutate: yes |
| `docs/proposals/move-selfcast-harness.js` | 314 | rewrite | Checks sound (chain math, revisits, Hex, flat damage, setWeather, Substitute, heal aura, stat buffs, commitment). Cut section pass lines 76, 93, 108, 122, 129, 144, 150, 178, 211, 252, 276, 299, 310 (several print rolled rates). The final line has a leading newline. prints pass lines. mutate: yes |
| `docs/proposals/move-sim-harness.js` | 309 | keep | Guards move sim golden damage, gates, fans, casting cadence, stun and death, hit-time stats, routing, props, crit mix. Only FAIL lines plus one summary. mutate: yes |
| `docs/proposals/move-travel-harness.js` | 355 | rewrite | Checks are sound (aimTrack, Flamethrower, Rock Slide, delay, Psychic, Bubble Beam, Fairy Wind, Aura Sphere, Confusion, determinism). Cut the section pass lines at 137, 146, 191, 199, 222, 260, 282, 317, 329 (prints an Aura Sphere reach value), 332, 343, 351, and the n/n line 353 can stay as the single line. prints pass lines. mutate: yes |
| `docs/proposals/pixel-dither-harness.js` | 114 | keep | Guards the two-type rim dither mask (pure left and right, dithered band, rising density, seeded) and its painting. mutate: yes |
| `docs/proposals/player-entity-harness.js` | 356 | rewrite | About 20 cuts. lines 117 to 141: class, prototype, statics placement and method lists (cut: rule 3, layout), but keep the DODGE, SWAP_LOCK and xpFor values at lines 138 to 140. line 129: "the co-op follow is human only" (cut: co-op). lines 292 to 327: source greps, NEED array and isPlayer counts (cut: rule 3). The controller, aim, hurt and #97 checks stay. mutate: yes |
| `docs/proposals/player-move-trace-harness.js` | 497 | rewrite | 2 cuts. line 407: "game.js: your frame runs swap, shake, body, slot hold, sim pass in that order" (cut: rule 3, a source-text grep of game.js). line 408: "game.js: your slot keys are read before your frame (handleKeys)" (cut: rule 3, grep). The live trace replay and the leader-frame order checks stay. mutate: yes |
| `docs/proposals/pokebox-copies-harness.js` | 476 | rewrite | Prints 23 section header lines on a clean run (lines 32 to 473), so cut those and keep only the final line. The checks themselves (byte layout, rolls, clean, boxes, selling, lock, favorite, nickname, bulk sell) guard save-copy behavior and keep. Prints pass lines. mutate: yes |
| `docs/proposals/pokebox-evs-harness.js` | 176 | rewrite | 19 source-regex checks at lines 152 to 171 (enemy.js payKill, game.js evKill, endRun and quitRun, run-ui.js, ev-screen.js, dev.html and main.js NEED). Cut all (rule 3, wiring and layout). Main ones: line 161 "the old allocation screen is retired..." and line 162 "the EV screen loads (dev.html) and is required (main.js NEED)". Lines 1 to 146 keep (stat math, yields, banks, caps). mutate: yes |
| `docs/proposals/pokebox-stats-harness.js` | 157 | rewrite | Line 151 "game.js: the roster loop passes the slot uid to buildFighter" and line 152 "game.js: buildFighter builds the Player with the copy profile" (cut: rule 3, source greps of wiring). The rest guards IV, nature and HP math, profileOf and setIvNature. mutate: yes |
| `docs/proposals/rescue-harness.js` | 371 | rewrite | Prints section lines 1 to 6f on a clean run, so cut those. Line 219 also prints the flee miss counts. Section 5d checks "in co-op not at all" (cut that part: rule 3, co-op is deferred). The rest checks against the acquisition spec figures and keeps. Prints pass lines. mutate: no |
| `docs/proposals/run-info-harness.js` | 281 | rewrite | Pure run-info rows (Faints, zeros and so on) stay. Cut lines 190 to 214 (pause-menu mount greps, dev.html order, 200/201 NEED array (rule 3, wiring); 203 to 207 G.Debug runinfo/regionbest/recordcheck (rule 3, dev tool); 209 to 212 getter source greps), and 274/275 RunStatsBox greps (wiring). Line 247 "still twelve rows" pins a list length (rule 2). mutate: yes |
| `docs/proposals/run-stats-harness.js` | 467 | rewrite | About 20 cuts. line 220: "no record or no slot: every write is a no-op (no throw)" and line 321: "a leader with no record: its hooks are no-ops" (cut: rule 1, both are ok(true)). lines 374 to 392 and 455 to 462: onDealt call text, NEED array, dev.html load order, endRun, regionRecord and fightStartedAt regexes (cut: rule 3, source greps). The logic checks stay. mutate: yes |
| `docs/proposals/shop-screens-harness.js` | 263 | rewrite | 17 cuts. All of section 10, lines 175 to 197 (14 checks: dev.html order, NEED, SCREENS, the game.js and shop-ui.js regexes) (cut: rule 3, wiring and source greps). line 84: "the price reads no run time and no level" (cut: rule 3, a grep; line 82 tests it). lines 230 and 232: "no longer read bans" (cut: rule 3, greps). mutate: yes |
| `docs/proposals/shops-harness.js` | 182 | rewrite | 14 cuts. Section 7, lines 168 to 179 (11 checks: dev.html order, NEED, gym.js, game.js and hud.js regexes) (cut: rule 3, wiring). line 76: "shops.js keeps time only from the run clock" (cut: rule 3, a grep; line 80 tests the behaviour). lines 158 to 160: "no shops in co-op" (cut: rule 3, a co-op only path). line 134: "no opens soon notice" (cut: rule 1, a dead feature). mutate: yes |
| `docs/proposals/silver-harness.js` | 106 | rewrite | 12 cuts (rule 3, source greps of wiring or layout): line ~37 (levelForTime grep part), lines ~67-70 (startRun/endRun/save greps), ~74-77 (enemy.js grep), ~82-85 (hud greps, co-op hidden), ~89-92 (dev.html order, NEED), ~96-101 (png size, sheet entry). Keep sections 1 to 4b. mutate: yes (the mutate file must drop the SV_GAME/ENEMY/HUD/DEV/MAIN mutants too). |
| `docs/proposals/speed-band-harness.js` | 106 | rewrite | line ~99: "6: wild enemy speed reads G.Stats.speedToPx" (cut: rule 3, source grep). The rest guards the 0.95 to 1.05 band, speed ordering, median rate 1, IV/nature/EV effect, the dodge tick and Bright Powder. |
| `docs/proposals/starter-regions-harness.js` | 35 | keep | Guards 9 regions in order, 3 starters each, the right generation, Grass/Fire/Water order, a start move, no repeats. mutate: yes |
| `docs/proposals/stat-stage-harness.js` | 212 | keep | stat stage trackers: Gate, Duration, Self-drop Gate, clamps, who rolls, bench and faint, pure buffs, crit stages. Prints pass lines (section summaries, lines 89, 105, 114, 131, 143, 151, 167, 178, 190, 209). mutate: yes |
| `docs/proposals/status-sliceA-harness.js` | 87 | rewrite | lines ~81-84, section 9 "logger DOT line lacks percent" (cut: rule 3, G.Log is the dev combat logger; it also skips itself silently). The rest guards the STATUS table, immunities, burn, poison and Toxic math, and refresh. Prints pass lines. |
| `docs/proposals/status-sliceC-harness.js` | 134 | rewrite | Prints pass lines plus a blank line. Line 83, the strong-host freeze and sleep window block is empty, so it cannot fail (cut or reshape: rule 1). Lines 110 to 111, section 10 has no asserted control (it says "movement is stubbed"), so stand-still is vacuous (reshape: rule 1). Line 74, 200 random sleeps (reshape: random low then high). Line 126, 0.62 bound vs the "~2 s in 10.5" comment (see questions). |
| `docs/proposals/status-sliceD1-harness.js` | 64 | rewrite | line ~37: "'APPLY_GAP' in S / 'ROLL_GAP' in S" part (cut: absence of legacy code). line ~59: source greps "enemy movement does not read Stages.speedMul" and "Enemy.update does not tick the stages" (cut: rule 3, the expiry through Enemy.update already covers it). Prints pass lines. |
| `docs/proposals/status-sliceD2-harness.js` | 105 | rewrite | line ~46: "remote copies do not flinch (co-op deferred)" (cut: rule 3, co-op only). line ~72: "movement does not read the recoil" (cut: rule 3, source grep, the Enemy.update checks already cover it). The rest guards flinch lost actions, recoil, hold and taunt. Prints pass lines. |
| `docs/proposals/status-sliceE1-harness.js` | 119 | rewrite | line ~60: "63 carriers" and line ~63: "class table: 47 primary / 16 secondary" (cut the counts: rule 2, incidental roster size; keep the both-ways set match). line ~112: rebind check (reshape: see Bugs). Sections 5 and 8 read expected values from C.cap and C.nova.stack (reshape to the ruled numbers). Prints pass lines. |
| `docs/proposals/status-sliceE2b-harness.js` | 72 | keep | Guards faint and revive clearing statuses, bench ticking, and auto-shake at 3 taps per second. Prints pass lines. The header still describes E2b self-cast and E2d sections that were removed (stale comment). |
| `docs/proposals/team-cards-harness.js` | 452 | rewrite | Cut the section headers (lines 91 to 449). Cut lines 395 and 396, the debug cards set (rule 3, G.Debug). Cut the source greps at lines 196, 197, 241, 303, 389, 447 and 448 (rule 3). line 186: "eligible <card>" (reshape: rule 2, it pins full move-id lists that change whenever a move is added). lines 364 and 367: legacy-path-gone checks (cut: rule 3, layout). Prints pass lines. mutate: yes |
| `docs/proposals/team-harness.js` | 286 | rewrite | Behaviour checks (lines up to about 245: stores, swap carry, bench tick, faint report) stay. Cut lines 254 to 272 (about 17 source greps of game.js, e.g. 269 "pl follows the Team in exactly two places"), 274 "team.js has no sound, camera..." (rule 3, layout), dev.html script order (276 to 280), 281 "the NEED array lists Team" (rule 3, wiring). mutate: yes |
| `docs/proposals/team-menu-harness.js` | 166 | keep | Guards revert by copy, slot 1 never empty, no duplicated or lost copy, sell protection and coin math, full box refusal, list filters and sorts. Prints pass lines (section headers). mutate: yes |
| `docs/proposals/tokens-harness.js` | 77 | keep | Guards that every colour token resolves, and the Unified palette (all different, grey order, ramp lightness order). |
| `docs/proposals/type-chart-harness.js` | 550 | rewrite | Prints pass lines (section headers 1 to 6). Section 6 is 6 source-text greps, cut all: line 534 "boss-ai: the leader factor folds no STAB", 535 "stabFor", 537 "combat.js: contact and shots send STAB", 539 "hazards.js...", 542 "move-effects: flat damage has no STAB" (rule 3, wiring; sections 2 and 5 already test the behaviour). Line 544 "debug.js: all 8 test-dummy spawns are typeless" (cut: rule 3, G.Debug tool). mutate: yes |
| `docs/proposals/ui-readers-harness.js` | 170 | rewrite | Prints pass lines. Line 35 "186 resolved defs..." (reshape: rule 2, list length that grows with content). Line 56 "the expected badge table covers 63 moves" (cut: rule 1, counts the harness's own table). Section 8, lines 160 to 165 (tools/kind-guard.js) (cut: rule 3, tools/ script). mutate: yes |
| `docs/proposals/upgrades-harness.js` | 185 | rewrite | line 51: "the catalog holds N upgrades, the design 10" (cut: an incidental count; line 50 already checks each of the 10 by id, so this only breaks when an upgrade is added). Prints pass lines (lines 53, 66, 85, 103, 130, 146, 182). No mutate file. |

### Questions (harnesses), ruled 2026-12-02

Settled as plain engineering calls (Jess, 2026-12-02), plus the retune test (decision 2026-12-02-213-the-retune-test),
which every rewrite applies to each check it touches. Untouched files are converted under #110.

1. The old single-body gym path: its harnesses (boss-owner, boss-split, gyms-only, gym-reward) stay while the code ships and are deleted with it in #111 slice 12.
2. G.Gyms.validate: tested (the shape kind of check, TEST-FIRST step 3).
3. Fight-start console warnings that never block (card budget, teamItemWarn, the intelligence override): dev tooling, their checks are cut.
4. Pinned authored tuning: cut, or rewritten on made-up inputs or against the game's own constants.
5. Code invariants: "G.MoveDefs stays frozen and unchanged after folds" stays (a mutated def corrupts the next fold); "a retired thing stays gone" checks are cut (git history covers them), retired fields absent from resolved effects included.
6. Anti-vacuity: fixture sanity checks stay (they guard the test itself); sweep-count floors become "at least one" or are derived from the data.
7. Exact content: UI text and save byte sizes are not pinned; keybinds are checked as relations (every action bound, no conflicts, reset returns the default preset as the game defines it); row counts and the banned-item list are derived from the game's own lists; leader-ai baseline constants are read from the game or cut.
8. The golden movement trace replay in player-move-trace is cut: it guarded the closed #43 refactor and pins movement tuning.
9. Source greps standing for real rules: "a quit gives no EVs, a fall or crash keeps them" becomes a behavior test where the harness can drive it; the bench faint toast is already covered by the smoke team/bench-poison-faints, so its grep is cut; the rest are cut where other checks cover them.
10. "Every routed move has a scenario" stays (CLAUDE.md move review rule); parity against the frozen legacy table is cut (the legacy code is gone).
11. ball-sprites and "every colour token resolves": game functionality, they stay.
12. learnset and team-cards reading tools/move_import.js and the import batches: left as is; an issue is drafted to move the held move list into game data.
13. G.Gym.debugLoop and debugEsc: used as test setup, never tested themselves; their clamp checks are cut.
14. status-sliceC stun bound: derived from the status constants plus a frame of slack.
15. boss-owner section 2: a made-up card pool, as leader-stats section h does.

### Bugs and stale checks seen (to confirm with node before fixing)

- move-riders 127: FIXED 2026-12-02 (the String Shot -2 check sat after a `//` on the same line, so it never ran; now on its own line with the actual stage in the message).
- status-sliceE1 115: FIXED 2026-12-02 (the rebind check only failed when a conflict was reported and attack_2 still held keyj; it now fails whenever attack_2 still holds keyj, printing both bindings). Still open: section 8 reads its expected stack from C.nova.stack, so it cannot catch a wrong constant.
- status-sliceC 83: an empty if block, so the strong-host freeze window is never asserted; section 10's stand-still check runs with movement stubbed, so it proves nothing.
- status-sliceA section 9: wrapped in try/catch, logs "skipped" instead of failing (and it tests the dev combat logger).
- drops 105: the pass text says Gholdengo 6 and rescue 12, the checks expect 7 and 13.
- leader-stats 26: LS_HUD points at js/ui/hud.js, which the harness never loads, so a mutation of it cannot fail.
- leader-ai 2506: a SimBus move:cast listener is never removed (inert, but it leaks into later sections); line 140's comment on blocked() is stale; section 16e is still blocked on #60.
- shops 134 and shop-screens 180 guard "opens soon" text that was removed in step 4.
- Stale headers or labels: evolve (still "red until built"), items-f1 (still "11-item port"), status-sliceE2b (lists removed sections), ground-items (two sections numbered 7), keep-sell 13 (the run-trace reason for loading simbus.js), gym-leader MISTY_A comment; elites about 89 assigns a value to itself.

## tools/check.js steps

Reviewed 2026-12-02 (Quick). "open" rows wait on the questions under the table, asked with no default.

| Line | Step | Verdict | Notes |
|---|---|---|---|
| 38 | 1. Syntax check (node --check): game code, tools, the service worker. | keep | tools/ stays in: a tool that does not parse is broken, and the check is cheap; ruled 2026-12-02 |
| 54 | 2. Harnesses: every *harness*.js under docs/ (exit code 0 and no line containing FAIL). | rewrite | cut the empty `KNOWN_STALE` list and its skip branch (nothing left to skip since the migration); the run itself stays (exit 0 and no FAIL or Error line). Per-file verdicts: the Harnesses table |
| 85 | 2b. Invariant I1 guard: the new combat files (js/systems/move-*.js) must never mention the legacy move `kind`, comments included. | keep | a guard rail against a finished migration sliding back (cheap, not a test); ruled 2026-12-02 |
| 99 | 2c. Legacy move guard (slice 7a, final in 7b-2b): no legacy move-table read (G.Moves.BY_ID, G.Kinds, a move's kind) in any game file (tools/kind-guard.js). | keep | guard rail, as 2b; ruled 2026-12-02 |
| 114 | 2d. Decision front matter guard: every docs/decisions/*.md carries the five front matter fields (tools/decision-frontmatter.js). | keep | cheap docs lint, and the only check on decision files written from Quick; ruled 2026-12-02 |
| 126 | 2e. Behavior layer guard (#186): js/ui/lib/behavior/ holds no looks (no six-digit hex colour, as | keep | was delete; a guard rail like 2b and 2c, so deleting it was inconsistent (2026-12-02) |
| 160 | 3. export_moves.js --check | keep | js/data/moves-generated.js matches its source JSON (no hand edits) |
| 160 | 3. move_import.js --check | keep | the built move catalog matches the import batches |
| 160 | 3. validate_moves.js | keep | every move passes the grammar in js/data/move-attributes.js |
| 160 | 3. validate_moves.js --resolved | keep | every resolved move (G.MoveDefs) passes the grammar |
| 160 | 3. move_parity.js | delete (done 2026-12-02) | rule 1: a report, exit 1 only on a crash or its own self-test; cd and power are compared against the archived legacy table and never gate |
| 160 | 3. export_learnsets.js --check | keep | js/data/learnsets.js matches pokeapi |
| 160 | 3. gym_contact.js --check | keep | the gym and Move Shop contact masks match their PNGs |
| 160 | 3. gym_colors.js --check | delete (done 2026-12-02) | rule 3: assets/tileset/gyms/gym-colors.json is read only by tools/gym_recolor.js, never by the game |
| 160 | 3. type_colors.js | keep | G.U.TYPE_COLOR and its light and dark sets match the HUD-STYLE.md table, 18 types |
| 160 | 3. library_doc_colours.js --check | delete (done 2026-12-02) | rule 3: the copy feeds the library board in tools/library (a dev page), not the game |
| 160 | 3. species_names.js | keep | every pokedex.js name is the official English one (pokeapi, language 9) |
| 160 | 3. items_report.js --check | keep | a freshness check on a generated file, like the others; ruled 2026-12-02 |
| 160 | 3. evolvable_data.js --check | keep | js/data/evolvable.js (Eviolite) matches pokeapi |
| 160 | 3. growth_data.js --check | keep | js/data/growth-curves.js matches pokeapi |
| 160 | 3. stage_one_data.js --check | keep | js/data/stage-one.js (rescue pool) matches pokeapi and its exceptions |
| 160 | 3. species_traits.js --check | keep | js/data/species-traits.js (copy rolls) matches pokeapi and pokedex.js |
| 160 | 3. status_anims.js --check | keep | js/data/status-anims.js and the stat streaks match assets/status |
| 203 | 4. Lint (ESLint): errors fail the run, warnings are counted. | rewrite (done 2026-12-02) | was warn-only (rule 1); errors were 0, so failing on them costs nothing; ruled 2026-12-02 |
| 223 | 5. Format drift (Prettier): a file needing npm run format fails the run. | rewrite (done 2026-12-02) | was report only (rule 1); CLAUDE.md already makes a clean format a commit condition; ruled 2026-12-02 |
| 239 | 6. Dashboard (tools/dashboard.js): code map vs dev.html, design map tag counts, board totals, the page embeds its data. | delete (done 2026-12-02) | rule 3: the project dashboard is a dev tool (same ruling as the telemetry dashboard) |

### Questions (check.js), ruled 2026-12-02

All five settled as plain engineering calls (Jess: "good software dev engineering practices"); the verdicts above say how.

## smoke-berry-slots.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 55 | old save without berrySlots reads as 1 slot | fold | shop/berry-pocket-buy starts from an old save (1 square lit); ground-items-harness section 7 checks berrySlots({}) is 1 |
| 2 | 77 | the Berry Pocket lights 1 of its 4 squares | keep | shop/berry-pocket-buy |
| 3 | 78 | its Buy offers slot 2 at its price ([x]) | keep | shop/berry-pocket-buy |
| 4 | 86 | confirm names the 9,000 price | keep | shop/berry-pocket-buy |
| 5 | 88 | cancel spends nothing and keeps 1 slot | keep | shop/berry-pocket-cancel |
| 6 | 103 | buying slot 2 spends 9,000 and saves 2 slots | keep | shop/berry-pocket-buy (exact coins 1000 and berrySlots 2) |
| 7 | 108 | the Berry Pocket lights 2 squares | keep | shop/berry-pocket-buy |
| 8 | 109 | slot 3 is next at its price but unaffordable (refuses) at 1,000 ([x]) | keep | shop/berry-pocket-buy |
| 9 | 132 | too few coins refuses | rewrite | moved to items-f3d3-harness section 4 (pure rule, no browser needed) |
| 10 | 133 | slot 3 costs 23,000 | rewrite | moved to items-f3d3-harness section 4 |
| 11 | 134 | slot 4 costs 60,000 and comes only after slot 3 | rewrite | moved to items-f3d3-harness section 4 |
| 12 | 135 | nothing past 4 slots | rewrite | moved to items-f3d3-harness section 4 |
| 13 | 136 | berry slot prices are the team item slot prices | delete | rule 1: berrySlotPrice is defined as G.Items.slotPrice, so the check cannot fail; the exact prices are checked in section 4 |
| 14 | 161 | a 3-slot run holds 3 berries and refuses a 4th | delete | rule 4: duplicate of ground-items-harness section 7 (canTake refuses a full bag and a duplicate, reading save.berrySlots) |
| 15 | 163 | no page errors[x]: [x] / [x] | fold | the runner fails every test on any page or console error |

## smoke-catch-detail.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 71 | the catch screen opens | keep | catch/opens-with-owned-faces |
| 2 | 104 | no side panel before anything is hovered | keep | catch/opens-with-owned-faces (exact: both panels null) |
| 3 | 105 | one face per owned Eevee | keep | catch/opens-with-owned-faces |
| 4 | 111 | hovering a face previews its panel on the right | keep | catch/hover-previews-face |
| 5 | 113 | no tooltip shows on a face, even past the Tooltip Delay | keep | catch/hover-previews-face |
| 6 | 118 | leaving the face takes the preview away | keep | catch/hover-previews-face |
| 7 | 125 | a click pins the face: its panel stays | keep | catch/click-pins-face (lib/catch.js pinFirstFace) |
| 8 | 129 | hovering another face previews it over the pin | keep | catch/click-pins-face |
| 9 | 133 | leaving it brings the pinned panel back | keep | catch/click-pins-face |
| 10 | 135 | the owned panel names its nature and ability | keep | catch/click-pins-face |
| 11 | 145 | the lock mark switches the copy in the save | keep | catch/lock-mark-saves |
| 12 | 151 | Hex flips catchHex only | keep | catch/hex-flips-own-setting |
| 13 | 160 | Esc unpins the face | keep | catch/escape-unpins-first |
| 14 | 161 | that Esc does not ask to let go | rewrite | catch/escape-unpins-first: reads scr-ask only (the old check also matched two selectors that no longer exist) |
| 15 | 168 | Detail is remembered on this device | keep | catch/detail-shows-wild-copy |
| 16 | 169 | Detail shows the wild copy: its own nature and ability | keep | catch/detail-shows-wild-copy |
| 17 | 173 | the wild copy is not one of the owned ones | keep | catch/detail-shows-wild-copy |
| 18 | 188 | Left from the belts reaches Detail and the wild panel | rewrite | catch/keys-left-to-detail: exact path, Left from the belts lands on detail, Enter turns it on, Left goes on to catch-wild-hex (was any toggle with the cursor, after four blind presses) |
| 19 | 190 | no page errors[x]: [x] / [x] | fold | the runner fails every test on any page or console error (the old check let font and net errors through) |

The [shot folder] option is dropped; a look test can replace it if Jess wants one.

## smoke-evolve.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 78 | G.Evolution is loaded (written first: red until 8b is built) | fold | every evolve test fails without G.Evolution: the button, mark, ask and popup are all missing |
| 2 | 164 | Bulbasaur at OOR 15: Evolve is shown greyed | keep | evolve/greyed-tooltip-names-need |
| 3 | 166 | its tooltip names Ivysaur and OOR level 16 ([x]) | keep | evolve/greyed-tooltip-names-need |
| 4 | 169 | Kadabra: the tooltip names Alakazam and the Box Link | keep | evolve/greyed-tooltip-names-need |
| 5 | 170 | the greyed Evolve tooltip passes the shared checks ([x][data-action="evolve"][x], ) | keep | evolve/greyed-tooltip-names-need (both tooltips, was the last one read) |
| 6 | 177 | the ready mark is on Applin only ([x],) | keep | evolve/ready-mark-on-ready-only |
| 7 | 187 | the mark sits at the top right of the portrait | keep | evolve/ready-mark-on-ready-only |
| 8 | 192 | Level Up that makes Bulbasaur ready toasts once | keep | evolve/level-up-toasts-once |
| 9 | 194 | Bulbasaur now has the ready mark | keep | evolve/level-up-toasts-once |
| 10 | 197 | a second Level Up on a copy already ready does not toast again | keep | evolve/level-up-toasts-once |
| 11 | 202 | Bulbasaur ready: Evolve is live | keep | evolve/ask-cancel-keeps |
| 12 | 205 | Evolve asks first | keep | evolve/ask-cancel-keeps |
| 13 | 206 | the ask names Ivysaur | keep | evolve/ask-cancel-keeps |
| 14 | 209 | Cancel leaves Bulbasaur as it was | keep | evolve/ask-cancel-keeps |
| 15 | 221 | the evolve sequence plays after Confirm | keep | evolve/confirm-saves-during-sequence |
| 16 | 222 | the evolved copy is saved before the sequence ends | keep | evolve/confirm-saves-during-sequence |
| 17 | 228 | the sequence ends on its own | keep | evolve/confirm-saves-during-sequence (waits for the end within 6 s, was a fixed 6 s sleep) |
| 18 | 230 | Ivysaur at OOR 16+ carries no ready mark (its next evolution is at 32) | keep | evolve/confirm-saves-during-sequence |
| 19 | 241 | Applin with two apples: the popup shows Flapple and Appletun ([x],) | keep | evolve/branch-popup-choice |
| 20 | 250 | the portrait clicked is the species | rewrite | evolve/branch-popup-choice: the pick must ask, naming Appletun (was Confirm only if an ask happened to open) |
| 21 | 252 | only the Sweet Apple was spent | rewrite | evolve/branch-popup-choice: the whole item store compared (a spent item leaves the save) |
| 22 | 266 | Bag opens a list with EXP Bag and Items Bag ([x],) | keep | team-menu/items-bag-lists-bought (exactly the two rows) |
| 23 | 281 | the Items Bag lists what was bought, fatigue items first, then the Shop order ([x],) | keep | team-menu/items-bag-lists-bought |
| 24 | 287 | each row shows its count | rewrite | team-menu/items-bag-lists-bought: every row's count compared (was two) |
| 25 | 299 | Moomoo Milk dragged onto Kadabra at 50%: fatigue 40% | keep | team-menu/fatigue-item-on-tired |
| 26 | 300 | one Moomoo Milk was spent | keep | team-menu/fatigue-item-on-tired |
| 27 | 309 | a Moomoo Milk on Ivysaur at 0% is refused and kept | keep | team-menu/fatigue-item-refused-rested |
| 28 | 316 | the Metal Coat on Onix opens the Evolve ask | keep | evolve/item-drop-opens-ask |
| 29 | 318 | the ask names Steelix and both items | keep | evolve/item-drop-opens-ask |
| 30 | 324 | Cancel spends nothing | keep | evolve/item-drop-opens-ask |
| 31 | 331 | a Love Sweet on Onix is refused, naming the item | keep | evolve/item-drop-refused (also checks the Love Sweet is kept) |
| 32 | 335 | and asks nothing | keep | evolve/item-drop-refused |
| 33 | 337 | the Chipped Pot on Sinistea opens the Evolve ask | keep | evolve/pot-chooses-route |
| 34 | 341 | Sinistea evolved into Polteageist | keep | evolve/pot-chooses-route |
| 35 | 342 | the Chipped Pot was spent, the Cracked Pot kept | rewrite | evolve/pot-chooses-route: the whole item store compared |
| 36 | 345 | the Bag button reads "Bags" | keep | team-menu/items-bag-lists-bought |
| 37 | 372 | friendship [x] shows the hearts [x] ([x]) | rewrite | team-menu/friendship-hearts: one value per team slot (0, 1, 127, 128, 160, 255), read by selecting each; 244 dropped since 160 already mixes the digits |
| 38 | 379 | the hearts tooltip reads Friendship 127 ([x]) | keep | team-menu/friendship-hearts |
| 39 | 398 | fatigue 50% fills half the bar ([x]) | keep | team-menu/fatigue-bar |
| 40 | 399 | the exhausted tick sits at 80% of the bar ([x]) | keep | team-menu/fatigue-bar |
| 41 | 404 | its tooltip reads Fatigue 50%/100% ([x]) | keep | team-menu/fatigue-bar |
| 42 | 408 | the Friendship and Fatigue tooltips pass the shared checks ([x].tm-hearts[x].tm-fatigue[x], ) | keep | team-menu/friendship-hearts and team-menu/fatigue-bar (each its own tooltip) |
| 43 | 426 | fatigue 79.99% reads 79%/100%, rounded down ([x]) | keep | team-menu/fatigue-bar |
| 44 | 428 | at 79.99% no portrait shows the down arrow | keep | team-menu/exhausted-arrow (a 79.99% and an 80% copy side by side: exactly two arrows) |
| 45 | 431 | at 80% the slot portrait shows the down arrow | keep | team-menu/exhausted-arrow |
| 46 | 432 | and so does its grid portrait | keep | team-menu/exhausted-arrow |
| 47 | 434 | fatigue 80% fills to the tick | keep | team-menu/fatigue-bar |
| 48 | 439 | the lifted portrait shows the down arrow | keep | team-menu/exhausted-arrow |
| 49 | 462 | Tangela: the greyed tooltip names Ancient Power ([x]) | keep | evolve/move-need-tooltip |
| 50 | 481 | a quit run with Ancient Power saved the Tangrowth flag | keep | evolve/move-flag-saved-on-quit |
| 51 | 485 | back at the menu the toast reads "Tangela is ready to evolve!" | keep | evolve/move-flag-saved-on-quit |
| 52 | 490 | no console or page errors[x]: [x] / [x] | fold | the runner fails every test on any page or console error |

One chained run became 16 tests: 11 in evolve/, and 5 in team-menu/ for the Bags, hearts and fatigue checks (they test the Team menu, not evolving). setTeam in lib/team-menu.js now takes a level, fatigue and friendship per member and returns the uids; lib/evolve.js holds the evolve and Items Bag steps.

## smoke-gym.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 79 | [x]: G.Debug.gym([x]) opens this gym, level [x] | fold | lib/gym.js openGym (exact leader and badge for gyms 2 and 3) |
| 2 | 115 | [x]: [x] is in the arena, [x] HP | rewrite | gym/misty-fight, gym/surge-fight: exact view (has its gym, boss bar shows) |
| 3 | 120 | [x]: body is [x]a Player entity[x]the old wild body | keep | gym/misty-fight (Player entity), gym/surge-fight (old wild body) |
| 4 | 136 | [x]: the leader casts and your own moves hurt it | keep | gym/misty-fight, gym/surge-fight |
| 5 | 142 | [x]: the first hit starts the enrage clock ([x] s)[x]: the first hit engages it, and it never enrages (none authored) | rewrite | gym/misty-fight, gym/surge-fight: exact engaged, enrages and clock state (none or running) |
| 6 | 185 | [x]: the arena is won and no leader is left | keep | gym/misty-win, gym/surge-win |
| 7 | 186 | [x]: one badge, [x] | keep | gym/misty-win, gym/surge-win (exact badge list) |
| 8 | 187 | [x]: one link | keep | gym/misty-win, gym/surge-win |
| 9 | 188 | [x]: the badge pays one level | keep | gym/misty-win, gym/surge-win |
| 10 | 197 | [x]: one kill and one boss on your record | keep | gym/misty-win, gym/surge-win |
| 11 | 201 | [x]: the leader paid its EVs | rewrite | gym/misty-win, gym/surge-win: exact, the bank grows by G.Copies.killEvs(leader) per stat (was any increase) |
| 12 | 202 | [x]: the win banks one Exp Candy (loop 1, one roll) | keep | gym/misty-win, gym/surge-win |
| 13 | 213 | [x]: back on the map, gym counted beaten ([x]) | keep | gym/misty-win, gym/surge-win |
| 14 | 217 | [x]: no console or page errors[x] [x] [x] | fold | the runner fails every test on any page or console error |
| 15 | 232 | threw: [x] | fold | the runner fails a test that throws, with its reason |

Deleted: the whole Brock (gym 1) run. Rule 4: Brock is a G.GymLeader like Misty, so his fight and win walk the same code path; only his data differs, which gyms.js validate() and the gym harnesses cover. Rows 1 to 14 counted once for the three leaders.

## smoke-hud-overlay.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 148 | Brock: loop 2 fields 2 Pokemon | keep | hud/boss/brock-name-bar |
| 2 | 151 | Brock: the overlay shows the name bar in the arena | keep | hud/boss/brock-name-bar |
| 3 | 153 | Brock: name line reads "[x]" | keep | hud/boss/brock-name-bar |
| 4 | 154 | Brock: level reads "[x]" on the right | keep | hud/boss/brock-name-bar |
| 5 | 155 | Brock: the name line starts at y [x] (got [x]) | keep | hud/boss/brock-name-bar |
| 6 | 156 | Brock: the bar is [x] px wide and centred (got [x] at x [x]) | keep | hud/boss/brock-name-bar |
| 7 | 160 | Brock: one circle per team member | keep | hud/boss/brock-name-bar |
| 8 | 161 | Brock: circles are 48 px, 54 px apart, the first on the bar's left edge | keep | hud/boss/brock-name-bar |
| 9 | 167 | Brock: the active circle is solid Rock colour ([x]) | keep | hud/boss/brock-name-bar |
| 10 | 171 | Brock: the benched circle has a black stroke | keep | hud/boss/brock-name-bar |
| 11 | 175 | Brock: the circle shows the portrait [x] | keep | hud/boss/brock-name-bar |
| 12 | 187 | Brock: a hit cuts one piece off the bar | keep | hud/boss/hit-cuts-piece (serial; times from the moment the piece appears, was from the hit) |
| 13 | 189 | Brock: the piece is still there at 0.9 s (the 1 s hold) | keep | hud/boss/hit-cuts-piece (serial; times from the moment the piece appears, was from the hit) |
| 14 | 191 | Brock: the piece is gone by 1.8 s (held 1 s, fell 0.4 s, removed) | keep | hud/boss/hit-cuts-piece (serial; times from the moment the piece appears, was from the hit) |
| 15 | 200 | Brock: a heal grows the fill and cuts no piece | rewrite | hud/boss/heal-grows-fill: the leader is set to half HP first, so the heal always has room (was after the hit test's cut) |
| 16 | 206 | Brock: after a swap the outgoing ring is black | keep | hud/boss/swap-rings |
| 17 | 210 | Brock: the incoming ring pulses | keep | hud/boss/swap-rings |
| 18 | 211 | Brock: the bar names the new Pokemon, no piece | keep | hud/boss/swap-rings |
| 19 | 217 | Brock: the ring holds solid once the 0.5 s i-frames end | rewrite | hud/boss/swap-rings: waits for the incoming Pokemon's i-frames to end, then for the pulse to stop (was a fixed 0.6 s) |
| 20 | 225 | Brock: a fainted circle is dimmed | keep | hud/boss/swap-rings |
| 21 | 230 | G.Debug.hudOverlay(false) hides the overlay | delete | G.Debug.hudOverlay is a dev toggle (js/core/debug-run-screens.js): dev tooling gets no smoke |
| 22 | 233 | G.Debug.hudOverlay(true) brings it back | delete | G.Debug.hudOverlay is a dev toggle (js/core/debug-run-screens.js): dev tooling gets no smoke |
| 23 | 247 | Lt. Surge: still the old one-Pokemon body | keep | hud/boss/surge-one-circle (the leader is not yet a Player entity: drop with host-model slice 12) |
| 24 | 248 | Lt. Surge: name line reads "[x]" | keep | hud/boss/surge-one-circle |
| 25 | 252 | Lt. Surge: one active circle in Electric colour | keep | hud/boss/surge-one-circle |
| 26 | 416 | player: the character info panel shows in a run | keep | hud/player/panel-layout |
| 27 | 419 | player: the life meter is [x] px at ([x], [x]) (got [x], ) | keep | hud/player/panel-layout |
| 28 | 431 | player: "[x]" at the end of the life meter | keep | hud/player/panel-layout |
| 29 | 435 | player: the portrait ring is [x] px at ([x], [x]) | keep | hud/player/panel-layout |
| 30 | 447 | player: the portrait shows [x] | keep | hud/player/panel-layout |
| 31 | 448 | player: half the EXP fills half the ring ([x]) | keep | hud/player/panel-layout |
| 32 | 450 | player: all four move slots show ([x], moves per slot) | keep | hud/player/move-slots |
| 33 | 451 | player: slots are 210 x 48 in a 2x2 grid at their 1080p places | keep | hud/player/move-slots |
| 34 | 461 | player: every slot has four 36 px wells | keep | hud/player/move-slots |
| 35 | 465 | player: one icon per move, a bond fills one well per move ([x],) | keep | hud/player/move-slots |
| 36 | 471 | player: the bonded slot has the bond pink rim | keep | hud/player/move-slots |
| 37 | 472 | player: slot bodies are the larger B2 grid | keep | hud/player/move-slots |
| 38 | 480 | player: a well is its type colour with the white type glyph ([x], [x]) | keep | hud/player/move-slots |
| 39 | 489 | player: every move shows its family badge ([x],) | keep | hud/player/move-slots |
| 40 | 493 | player: the cooldown is a clock wipe ([x] ) | keep | hud/player/move-slots |
| 41 | 497 | player: the empty slot is the dark disabled button | keep | hud/player/move-slots |
| 42 | 501 | player: only the active slot has the four cursor corners | keep | hud/player/move-slots |
| 43 | 505 | player: every slot shows its key ([x] ) | keep | hud/player/move-slots |
| 44 | 510 | player: the held item square is 40 px, right of the slots at x [x] | keep | hud/player/panel-layout |
| 45 | 517 | player: the held item name reads "[x]" | keep | hud/player/panel-layout |
| 46 | 518 | player: the Silver coin is 32 px (2x), right edge at x [x] | keep | hud/player/panel-layout |
| 47 | 525 | player: Silver shows whole coins ([x]) | keep | hud/player/panel-layout |
| 48 | 526 | player: Lv [x] left of the portrait, right edge at x [x] | keep | hud/player/panel-layout |
| 49 | 530 | player: the run timer "[x]" is centred under the slots | keep | hud/player/panel-layout |
| 50 | 534 | player: no status, no chips and no Shake Off prompt | keep | hud/player/panel-layout |
| 51 | 544 | player: paralysis and burn show as chips ([x] ) | keep | hud/player/status-chips-and-prompt |
| 52 | 548 | player: the PAR chip is 70 x 24 at its place, in the PAR fill, with cut corners and a timer bar | keep | hud/player/status-chips-and-prompt |
| 53 | 559 | player: the Shake Off prompt "[x]" is centred over the life meter | keep | hud/player/status-chips-and-prompt |
| 54 | 577 | player: the Shake Off bar is white and full when the status lands ([x]) | keep | hud/player/shake-off-bar |
| 55 | 583 | player: the Shake Off bar drains ([x] to [x]) | keep | hud/player/shake-off-bar |
| 56 | 600 | player: four Shake Off taps drop the bar ([x] to [x]) | keep | hud/player/shake-off-bar |
| 57 | 618 | player: bad poison is the PSN chip with the dark shade ([x]) | keep | hud/player/bad-poison-chip |
| 58 | 622 | player: nothing to shake off, no prompt | keep | hud/player/bad-poison-chip |
| 59 | 639 | effect chips: the worst bad band is 10 chips, statuses then drops ([x]) | keep | hud/player/bad-band |
| 60 | 643 | effect chips: the bad band fills its lower line (6 chips) first, then the line above | keep | hud/player/bad-band |
| 61 | 651 | effect chips: Shake Off sits above the four chip lines (top [x]) | keep | hud/player/bad-band |
| 62 | 662 | effect chips: Shake Off stays below your Pokemon (prompt top [x], feet at [x]) | keep | hud/player/bad-band |
| 63 | 670 | effect chips: nothing in the good band while only bad effects are live | keep | hud/player/bad-band |
| 64 | 687 | effect chips: 13 good effects fit as 11 and a "+2" ([x]) | keep | hud/player/good-band |
| 65 | 691 | effect chips: the good band sits at its fixed lines even with the bad band empty | keep | hud/player/good-band |
| 66 | 695 | effect chips: ATK is solid in the Attack stat colour, with a timer ([x]) | keep | hud/player/good-band |
| 67 | 701 | effect chips: the Occa guard is in the Fire type colour ([x]) | keep | hud/player/good-band |
| 68 | 705 | effect chips: buffs alone bring no Shake Off prompt | keep | hud/player/good-band |
| 69 | 716 | effect chips: Speed +2 and -3 is one SPE drop chip; the Fury altar power is FRY ([x]) | rewrite | hud/player/net-stage-and-altar: sets the Fury power itself (was left over from the good band step) |
| 70 | 734 | effect chips: the canvas buff stack stays off while the character panel is up | keep | hud/player/net-stage-and-altar |
| 71 | 743 | player: no rattle before a level-up | keep | hud/player/level-rattle (the end is a 0.9 s limit from the start, was a fixed 0.8 s wait) |
| 72 | 746 | player: a level-up rattles the Lv number | keep | hud/player/level-rattle (the end is a 0.9 s limit from the start, was a fixed 0.8 s wait) |
| 73 | 748 | player: the rattle ends after about 0.6 s | keep | hud/player/level-rattle (the end is a 0.9 s limit from the start, was a fixed 0.8 s wait) |
| 74 | 758 | level-up: the Lv number rattles at once | keep | hud/player/level-up-cards-confetti (serial) |
| 75 | 765 | level-up: at 0.5 s no cards yet and the game keeps playing ([x], [x] s run) | keep | hud/player/level-up-cards-confetti (serial) |
| 76 | 775 | level-up: the cards are open by 1.5 s and pause the game | keep | hud/player/level-up-cards-confetti (serial) |
| 77 | 776 | level-up: confetti bursts with the cards ([x] pieces) | keep | hud/player/level-up-cards-confetti (serial) |
| 78 | 781 | level-up: the confetti keeps falling while the game is paused | keep | hud/player/level-up-cards-confetti (serial) |
| 79 | 796 | level-up: a pick resumes play and the confetti starts fading ([x], open: [x] ) | rewrite | hud/player/level-up-cards-confetti: waits up to 0.3 s for the fade to start (was a fixed 0.15 s) |
| 80 | 805 | level-up: the confetti is gone within 1 s of the pick | keep | hud/player/level-up-cards-confetti |
| 81 | 814 | player: G.Debug.hudOverlay(false) hides the panel | delete | G.Debug.hudOverlay is a dev toggle (as rows 21 and 22) |
| 82 | 817 | player: G.Debug.hudOverlay(true) brings it back | delete | G.Debug.hudOverlay is a dev toggle (as rows 21 and 22) |
| 83 | 867 | roster: one row per filled slot, in slot order, keeping their keys ([x] ) | keep | hud/roster/rows-layout |
| 84 | 875 | roster: rows are 278 x 64 at x 16 ([x], ) | keep | hud/roster/rows-layout |
| 85 | 879 | roster: the lowest row sits 42 px above the bottom | keep | hud/roster/rows-layout |
| 86 | 905 | roster: a two-type row rims first type left, second type right, a one-type row its own type, no gradient ([x]) | keep | hud/roster/two-type-rim |
| 87 | 911 | roster: rows are 68 px apart | keep | hud/roster/rows-layout |
| 88 | 915 | roster: a 48 px held item square 8 px right of each row | keep | hud/roster/rows-layout |
| 89 | 919 | roster: the active row (slot 1) wears the selection cursor, the others do not | keep | hud/roster/rows-layout |
| 90 | 923 | roster: no swap cooldown shade before a swap | keep | hud/roster/rows-layout |
| 91 | 932 | roster: after a swap to slot 2 the cursor is on its row | keep | hud/roster/swap-cursor-cooldown |
| 92 | 936 | roster: the swap cooldown shades the benched rows, not the active one | keep | hud/roster/swap-cursor-cooldown |
| 93 | 948 | roster: a benched burn shows a BRN chip in its row; the active row shows none ([x] / [x] ) | keep | hud/roster/benched-status-and-faint |
| 94 | 965 | roster: a fainted row is dimmed, with no cooldown shade | keep | hud/roster/benched-status-and-faint |
| 95 | 971 | roster: 3 berry slots for 3 purchased; the stored Cheri Berry fills one ([x], [x]) | keep | hud/roster/berry-bag-and-run-items |
| 96 | 984 | run items: 2 boxes for 2 unlocked slots; Amulet Coin shows its name and icon ([x], [x],) | keep | hud/roster/berry-bag-and-run-items |
| 97 | 993 | run items: slot 1 is the lowest box, 280 px wide, 24 px from the right and 42 px from the bottom | keep | hud/roster/berry-bag-and-run-items |
| 98 | 1008 | run items: the name is inside its card, above the icon ([x]) | keep | hud/roster/berry-bag-and-run-items |
| 99 | 1018 | roster: a team of one shows no rows, the berry bag stays | rewrite | hud/roster/team-of-one: its own run from the start (was a second run in the same page) |
| 100 | 1074 | map: panel 24 px in from the top right corner | keep | hud/map/map-and-kills |
| 101 | 1075 | map: World Level number over its label ([x] / ) | keep | hud/map/map-and-kills |
| 102 | 1079 | map: the Map line names the biome in English ([x]) | keep | hud/map/map-and-kills |
| 103 | 1083 | kills: "123 Kills" outside an arena ([x]) | keep | hud/map/map-and-kills |
| 104 | 1084 | kills: centred at the top | keep | hud/map/map-and-kills |
| 105 | 1085 | weather: no card with no weather | keep | hud/map/map-and-kills |
| 106 | 1091 | weather: rain slides in with its icon and a timer ([x]) | keep | hud/map/weather-card |
| 107 | 1098 | weather: the card runs to the screen edge once it lands ([x]) | keep | hud/map/weather-card |
| 108 | 1102 | weather: the name is in the weather type Light colour | keep | hud/map/weather-card |
| 109 | 1103 | weather: the timer is Light over Base | keep | hud/map/weather-card |
| 110 | 1107 | weather: the icon is under the stripe layer | keep | hud/map/weather-card |
| 111 | 1113 | weather: on a change the old card slides off first | keep | hud/map/weather-change |
| 112 | 1116 | weather: then the new weather slides in (not Clear Sky) | keep | hud/map/weather-change |
| 113 | 1125 | weather: on its end the card slides off | keep | hud/map/weather-end-clear-sky (serial; the hold and fade are timed from Clear Sky's arrival) |
| 114 | 1128 | weather: Clear Sky slides in after it, with no timer | keep | hud/map/weather-end-clear-sky (serial; the hold and fade are timed from Clear Sky's arrival) |
| 115 | 1138 | weather: Clear Sky still holds just under 2.6 s after it arrived | keep | hud/map/weather-end-clear-sky (serial; the hold and fade are timed from Clear Sky's arrival) |
| 116 | 1141 | weather: then Clear Sky fades (its only exit that is not a slide) | keep | hud/map/weather-end-clear-sky (serial; the hold and fade are timed from Clear Sky's arrival) |
| 117 | 1143 | weather: and is gone after the fade | keep | hud/map/weather-end-clear-sky (serial; the hold and fade are timed from Clear Sky's arrival) |
| 118 | 1154 | kills: hidden during an arena fight | keep | hud/map/arena-hides-kills |
| 119 | 1155 | map: the panel stays in the arena | keep | hud/map/arena-hides-kills |
| 120 | 1214 | dps: the panel shows in a run | keep | hud/dps/panel-start (also the old unlisted check that HudModule is the Michroma file) |
| 121 | 1217 | dps: 16 px in from the top left, 320 px wide | keep | hud/dps/panel-start (also the old unlisted check that HudModule is the Michroma file) |
| 122 | 1218 | dps: the header names the active Pokemon ([x]) | keep | hud/dps/panel-start (also the old unlisted check that HudModule is the Michroma file) |
| 123 | 1219 | dps: 0 DPS before any hit ([x]) | keep | hud/dps/panel-start (also the old unlisted check that HudModule is the Michroma file) |
| 124 | 1220 | dps: no divider and no list before a card is picked | keep | hud/dps/panel-start (also the old unlisted check that HudModule is the Michroma file) |
| 125 | 1222 | dps: name, number and unit use Michroma ([x] ) | keep | hud/dps/panel-start (also the old unlisted check that HudModule is the Michroma file) |
| 126 | 1248 | dps: 600 damage reads [x] DPS after [x] s ([x]) | rewrite | hud/dps/hit-number-and-colour: the number and the finished seconds read in one go (the number moves each second) |
| 127 | 1253 | dps: Squirtle's stretch is Water Base ([x] ) | keep | hud/dps/hit-number-and-colour |
| 128 | 1270 | dps: the header follows the swap ([x]) | keep | hud/dps/swap-line |
| 129 | 1271 | dps: one continuous line, Water then Fire ([x] ) | keep | hud/dps/swap-line |
| 130 | 1275 | dps: a swap tick marks the change ([x] columns) | keep | hud/dps/swap-line |
| 131 | 1284 | dps: the divider shows once a card is picked | keep | hud/dps/card-list |
| 132 | 1285 | dps: the list names the run cards ([x] / ) | keep | hud/dps/card-list |
| 133 | 1289 | dps: each row shows its pick count, not a total ([x] ) | keep | hud/dps/card-list |
| 134 | 1296 | dps: the whole panel is at 60% by default ([x]) | keep | hud/dps/opacity-setting |
| 135 | 1302 | dps: the slider value applies at once ([x]) | keep | hud/dps/opacity-setting |
| 136 | 1305 | dps: never below 20% ([x]) | keep | hud/dps/opacity-setting |
| 137 | 1309 | dps: the setting defaults to on | keep | hud/dps/show-setting |
| 138 | 1315 | dps: the setting off hides the panel | keep | hud/dps/show-setting |
| 139 | 1316 | dps: the record keeps running while the panel is hidden | keep | hud/dps/show-setting |
| 140 | 1322 | dps: the setting on brings it back | keep | hud/dps/show-setting |
| 141 | 1332 | elite: no enemy name bar before an elite | keep | hud/elite/elite-name-bar |
| 142 | 1337 | elite: the dev spawner placed one | keep | hud/elite/elite-name-bar |
| 143 | 1339 | elite: the spawn message is English in code ([x]) | keep | hud/elite/elite-name-bar |
| 144 | 1345 | elite: the enemy name bar shows | keep | hud/elite/elite-name-bar |
| 145 | 1347 | elite: the name line reads "Elite <species>" ([x]) | keep | hud/elite/elite-name-bar |
| 146 | 1348 | elite: the level is its level for run time, rounded down like the World Level ([x]) | keep | hud/elite/elite-name-bar |
| 147 | 1352 | elite: no portrait circles ([x]) | keep | hud/elite/elite-name-bar |
| 148 | 1358 | species: stored in English ([x]) | fold | tools/species_names.js in check.js checks every species name is the English one |
| 149 | 1364 | elite: the bar hides once the elite is down | keep | hud/elite/elite-name-bar |
| 150 | 1414 | kit: the four kit files are ready and all [x] names the readers take are on G.HudOverlay.kit[x]: missing [x], [x] | fold | every HUD test renders its panel: a name missing from the kit throws a page error, which fails it |
| 151 | 1421 | kit: no two kit files hold the same name[x]: [x], [x] | delete | code layout (no name in two kit files), not game functionality |
| 152 | 1441 | built index.html: Preact, hooks, htm and Signals load from the bundle | delete | opt-in only (--built), never in a normal run, and index.html is gitignored; proposed home: a post-build check in tools/build.js |
| 153 | 1442 | built index.html: the overlay layer is mounted | delete | opt-in only (--built), never in a normal run, and index.html is gitignored; proposed home: a post-build check in tools/build.js |
| 154 | 1451 | built index.html: missing, run node tools/build.js first | delete | the --built message for a missing index.html (as rows 152 and 153) |
| 155 | 1456 | [x]: no page errors[x] ([x] / )[x] | fold | the runner fails every test on any page or console error |
| 156 | 1464 | [x]: threw [x] | fold | the runner fails a test that throws |

One file of 8 chained runs became 33 tests in tools/smokes/hud/ (boss, player, roster, map, dps, elite), shared steps in lib/hud.js. They run at 1920 x 1080 (viewport: HUD_VIEWPORT), where HUD-STYLE measures the HUD's fixed pixel sizes; the runner now takes a viewport per test. Three timed tests run serial.

## smoke-keep-sell.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 69 | the boxes leave three free places ([x]) | fold | lib/keep-sell.js openListAfterFall fails unless the boxes leave the free places asked for |
| 2 | 79 | a fall with no EVs offers Return Home | fold | lib/keep-sell.js openListAfterFall waits for Return Home on the results and clicks it |
| 3 | 102 | the list opens after the results | keep | keep-sell/fall-opens-list |
| 4 | 103 | one row per held catch ([x]) | keep | keep-sell/fall-opens-list |
| 5 | 104 | the first three that fit start as Keep ([x]) | keep | keep-sell/fall-opens-list |
| 6 | 105 | nothing is placed before the answer; the save holds them | keep | keep-sell/fall-opens-list |
| 7 | 120 | the arrow keys reach the last row | keep | keep-sell/keep-past-free-refused |
| 8 | 124 | a fourth Keep with three free places is refused | keep | keep-sell/keep-past-free-refused |
| 9 | 125 | the refusal says why | keep | keep-sell/keep-past-free-refused |
| 10 | 131 | Make Room opens the Team menu | keep | keep-sell/make-room-round-trip |
| 11 | 140 | leaving the Team menu returns to the list | keep | keep-sell/make-room-round-trip |
| 12 | 141 | the counter shows the freed place ([x]) | keep | keep-sell/make-room-round-trip |
| 13 | 142 | the marks are kept ([x]) | keep | keep-sell/make-room-round-trip |
| 14 | 148 | Pidgey can be kept with the freed place ([x]) | keep | keep-sell/make-room-round-trip |
| 15 | 156 | Esc confirms and closes the list | keep | keep-sell/escape-confirms (own setup with four free places, so Pidgey is the one sold) |
| 16 | 157 | the box grows by the four Keeps ([x]) | keep | keep-sell/escape-confirms (own setup with four free places, so Pidgey is the one sold) |
| 17 | 158 | coins rise by exactly the sold Oddish price | rewrite | keep-sell/escape-confirms: the sold catch is Pidgey with four free places from the start (was Oddish after Make Room) |
| 18 | 159 | the save no longer holds the catches | keep | keep-sell/escape-confirms (own setup with four free places, so Pidgey is the one sold) |
| 19 | 160 | one notice with the totals: [x] | keep | keep-sell/escape-confirms (own setup with four free places, so Pidgey is the one sold) |
| 20 | 176 | on the next load the list does not come back | keep | keep-sell/unanswered-sold-on-load |
| 21 | 177 | the load sold every held catch at its price | keep | keep-sell/unanswered-sold-on-load |
| 22 | 178 | the load says what happened: [x] | keep | keep-sell/unanswered-sold-on-load |
| 23 | 208 | every held catch carries its own copy | keep | keep-sell/owned-box-follows-row |
| 24 | 235 | the list opens for the held Eevee and Growlithe | keep | keep-sell/owned-box-follows-row |
| 25 | 236 | the owned box shows every owned Eevee, the team one too ([x]) | keep | keep-sell/owned-box-follows-row |
| 26 | 240 | the owned box follows the selection to Growlithe | keep | keep-sell/owned-box-follows-row |
| 27 | 249 | Detail is remembered on this device | keep | keep-sell/detail-follows-row |
| 28 | 250 | Detail shows the selected row: the held Growlithe copy | keep | keep-sell/detail-follows-row |
| 29 | 254 | the held panel follows the row to Eevee | keep | keep-sell/detail-follows-row |
| 30 | 256 | the held panel names the catch nature and ability | keep | keep-sell/detail-follows-row |
| 31 | 276 | hovering a face previews its panel | keep | keep-sell/owned-face-pins |
| 32 | 282 | Enter on the face pins its panel | keep | keep-sell/owned-face-pins |
| 33 | 283 | the owned panel has Sell | keep | keep-sell/owned-face-pins |
| 34 | 297 | a locked copy is refused: [x] | keep | keep-sell/sell-refusals |
| 35 | 299 | a team copy is refused: [x] | keep | keep-sell/sell-refusals |
| 36 | 303 | Sell asks first | keep | keep-sell/owned-sell |
| 37 | 307 | Esc in the dialog closes only the dialog | keep | keep-sell/owned-sell |
| 38 | 308 | nothing was sold | keep | keep-sell/owned-sell |
| 39 | 315 | Sell sold the copy | keep | keep-sell/owned-sell |
| 40 | 316 | the sale frees a place for the Keeps ([x]) | keep | keep-sell/owned-sell |
| 41 | 323 | the owned box drops the sold copy | keep | keep-sell/owned-sell |
| 42 | 326 | no page errors[x]: [x] / [x] | fold | the runner fails every test on any page or console error (the old check let font and net errors through) |

The shot folder option is dropped. A wait for a refusal now waits for the toast text to change, so an earlier toast cannot satisfy it.

## smoke-leader-overlay.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 63 | G.Debug.gym(2) opens Misty | fold | lib/gym.js openGym: every gym test fails unless G.Debug.gym(N) opens the expected leader and badge |
| 2 | 105 | the hitbox overlay is on | keep | gym/leader-planner-overlay |
| 3 | 106 | she runs a plan: [x] | rewrite | gym/leader-planner-overlay: exact, one plan line per plan step (was at least one step) |
| 4 | 108 | the plan lines: [x] / | rewrite | gym/leader-planner-overlay: the status line names the plan's goal (was a format regex) |
| 5 | 109 | a window bar per revealed move of yours ([x], ): [x] | rewrite | gym/leader-planner-overlay: exact bar list equals the revealed moves, and it waits for a reveal (the old check passed vacuously with none) |
| 6 | 113 | frames keep drawing with the overlay on: [x] in 6 s | delete | rule 2: 120 frames in 6 s is a frame-rate floor with no exact answer; a frame-rate collapse is a feel problem Jess sees, and the GPU-flag perf checks own it |
| 7 | 124 | Escape freezes it with the overlay up (state [x]) | delete | rule 4: duplicate of pause/quiet-pause-escape (the quiet pause freezes the clock); the overlay staying on is one flag nothing turns off |
| 8 | 130 | no page or console errors[x]: [x] / [x] | fold | the runner fails every test on any page or console error |

## smoke-move-review.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 119 | every batch move is listed ([x]) | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 2 | 123 | every move shows a review state | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 3 | 134 | [x]: waits for its ruling, no arena ([x]) | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 4 | 151 | [x]: casts in the arena with no error [x] | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 5 | 152 | [x]: its damage lands on the dummy ([x]) | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 6 | 168 | [x]: its pattern dropdown offers no "none" | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 7 | 181 | the server refuses to clear a pattern ([x]) | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 8 | 190 | the shape field is a dropdown of the grammar values ([x], ) | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 9 | 203 | radArc past its max is marked invalid | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 10 | 204 | Save refuses it and the batch file stays as it was | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 11 | 209 | [x] has no radArc field to range-check | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 12 | 218 | preview: [x] is [x] in the arena before any Save, batch file untouched | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 13 | 233 | pattern [x] to [x]: the shape fields and the proposal follow it, marked not saved | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 14 | 239 | the arena plays the new pattern and the batch file stays as it was | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 15 | 250 | picking the saved pattern again shows its fields | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 16 | 260 | Copy batch as JSON puts the batch file on the clipboard ([x] characters) | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 17 | 278 | Save: [x] [x] is [x] in the arena (entered [x]) | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 18 | 301 | Sign off puts [x] in batchReviewed | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 19 | 303 | the list shows [x] as signed off | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 20 | 306 | Back to proposed takes it out again | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 21 | 308 | the list no longer shows [x] as signed off | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 22 | 310 | no page errors[x]: [x] / [x] | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |
| 23 | 317 | the repo's own move files are unchanged | delete | rule 3: tests the Move Review dev tool, not the game (Jess, 2026-12-01: tests only test game functionality) |

## smoke-newcombat.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 106 | plain run: the move path is the only path (no flag since 7b), the player is alive | | |
| 2 | 112 | plain run: no console or page errors[x] [x] [x] | | |
| 3 | 133 | newcombat() placed 24 dummies ([x]) | | |
| 4 | 164 | [x]: cast [x]x, simCd [x], HUD flash stamped | | |
| 5 | 168 | [x]: timer falls one frame per frame (largest drop [x] s) | | |
| 6 | 171 | hits landed on the dummies ([x]) with the overlay on | | |
| 7 | 189 | Life Orb costs HP on routed casts ([x] -> [x]) | | |
| 8 | 190 | every slot of the quick test is routed | | |
| 9 | 206 | quick test: no console or page errors[x] [x] [x] | | |
| 10 | 237 | newcombat('riders') placed 24 awake dummies ([x]) | | |
| 11 | 267 | String Shot target held still [x] s, moved [x] px, Speed [x](no hit) | | |
| 12 | 278 | the root ended and the target walks again (moved [x] px) | | |
| 13 | 290 | Body Slam / Bite knocked a dummy (impulse [x]) | | |
| 14 | 291 | Bulldoze / Ice Beam left a Speed drop on [x] dummies | | |
| 15 | 292 | a major status (paralysis or freeze) was seen on hit dummies ([x] hits) | | |
| 16 | 301 | Giga Drain healed the player ([x] HP) | | |
| 17 | 306 | rider mode: no console or page errors[x] [x] [x] | | |
| 18 | 328 | newcombat('selfcasts') placed 24 awake dummies ([x]) | | |
| 19 | 339 | Swords Dance: Attack +2 ([x]) | | |
| 20 | 346 | Dragon Dance: Attack +1 more and Speed +1 ([x], [x]) | | |
| 21 | 363 | Substitute: HP [x] -> [x], shield [x]/[x], [x] s left[x]none | | |
| 22 | 384 | Aqua Ring healed [x] HP in about 4 s (6.25% of [x] every 2 s, two ticks) | | |
| 23 | 388 | self-casts: no console or page errors[x] [x] [x] | | |
| 24 | 415 | newcombat('specials') placed 14 slow dummies ([x]) | | |
| 25 | 434 | Thunderbolt chain hops reached [x] different dummies | | |
| 26 | 438 | Dragon Rage hits are 40 flat ([x], ) | | |
| 27 | 442 | Hex landed [x] hits | | |
| 28 | 443 | Flamethrower: caster Speed -2 and two commitments while it fires ([x], [x]) | | |
| 29 | 447 | specials: no console or page errors[x] [x] [x] | | |
| 30 | 469 | newcombat('[x]') placed 24 slow dummies ([x]) | | |
| 31 | 506 | [x]: cast [x]x | | |
| 32 | 507 | [x]: timer falls one frame per frame (largest drop [x] s) | | |
| 33 | 509 | [x]: stage rose (Speed [x], Defense [x]) | | |
| 34 | 513 | [x]: landed [x] hits | | |
| 35 | 515 | [x]: every slot is routed | | |
| 36 | 523 | [x]: no console or page errors[x] [x] [x] | | |
| 37 | 564 | newcombat('[x]') placed 16 awake dummies ([x]) | | |
| 38 | 593 | [x]: cast [x]x | | |
| 39 | 594 | [x]: timer falls one frame per frame (largest drop [x] s) | | |
| 40 | 595 | [x]: landed [x] hits | | |
| 41 | 624 | Rock Slide: telegraph seen on [x] frames, [x] landings | | |
| 42 | 625 | Flamethrower: the cone swung up to [x] rad from its cast heading | | |
| 43 | 627 | [x]: every slot is routed | | |
| 44 | 646 | [x]: no console or page errors[x] [x] [x] | | |

## smoke-pause-inventory.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 60 | the inventory module is ready | fold | every test fails if the panel is missing: they open it and use its slots |
| 2 | 106 | run screen berry bag is the tight grid, 20 px gaps (got [x]) | keep | pause-inventory/run-screen-berry-bag |
| 3 | 107 | only the 2 bought slots, no names ([x], [x]) | keep | pause-inventory/run-screen-berry-bag |
| 4 | 164 | the menu is open | fold | lib/pause-inventory openPauseMenu waits for G.PauseMenu.isFullyOpen (and pause/escape-toggles-pause-menu) |
| 5 | 199 | three grids of 4 slots | keep | pause-inventory/grids-and-locks (4 slots each, read as the filled and locked lists) |
| 6 | 203 | no panel frame ([x], [x]) | keep | pause-inventory/grids-and-locks |
| 7 | 207 | no labels, and no tooltip until a hover | keep | pause-inventory/grids-and-locks |
| 8 | 208 | berries: one stored, slots 3 and 4 dimmed (2 bought) | keep | pause-inventory/grids-and-locks |
| 9 | 213 | run items: one carried, slots 3 and 4 dimmed (2 bought) | keep | pause-inventory/grids-and-locks |
| 10 | 218 | pocket: 4 open slots, empty | keep | pause-inventory/grids-and-locks |
| 11 | 225 | berry tooltip shows its name on hover | keep | pause-inventory/store-tooltips |
| 12 | 226 | the berry tooltip is on top ([x] points covered) | fold | pause-inventory/store-tooltips: tooltipProblems covers on top |
| 13 | 227 | the berry tooltip passes the shared checks ([x], ) | keep | pause-inventory/store-tooltips |
| 14 | 232 | run item tooltip shows its name | keep | pause-inventory/store-tooltips |
| 15 | 233 | the run item tooltip is on top | fold | pause-inventory/store-tooltips: tooltipProblems covers on top |
| 16 | 234 | the run item tooltip passes the shared checks ([x], ) | keep | pause-inventory/store-tooltips |
| 17 | 240 | leaving a square hides its tooltip | keep | pause-inventory/store-tooltips |
| 18 | 248 | held slot: the square only, no name, no buttons | keep | pause-inventory/held-slot |
| 19 | 250 | held item tooltip shows its name | keep | pause-inventory/held-slot |
| 20 | 251 | the held item tooltip is on top | fold | pause-inventory/held-slot: tooltipProblems covers on top |
| 21 | 252 | the held item tooltip passes the shared checks ([x], ) | keep | pause-inventory/held-slot |
| 22 | 260 | drag held to pocket: the item is in the pocket and its effect is off | keep | pause-inventory/held-to-pocket |
| 23 | 264 | the held slot shows empty | keep | pause-inventory/held-to-pocket |
| 24 | 272 | a drop on nothing returns the item | rewrite | pause-inventory/drop-on-nothing-returns: dropped on the window corner (the old 960, 700 point was for 1920 x 1080) |
| 25 | 277 | Esc with items in the pocket asks; the menu stays | keep | pause-inventory/escape-asks-in-ball |
| 26 | 305 | the header chases into the ball | rewrite | pause-inventory/escape-asks-in-ball: in or out of the ball measured as a fraction of its width (was px at 1920 x 1080); waits for the slides to land, not 350 ms |
| 27 | 306 | Destroy and No are in the ball | rewrite | pause-inventory/escape-asks-in-ball: as row 26 |
| 28 | 307 | all three buttons slid out | rewrite | pause-inventory/escape-asks-in-ball: as row 26 |
| 29 | 308 | No has the focus first ([x]) | keep | pause-inventory/escape-asks-in-ball |
| 30 | 309 | only the filled pocket slots pulse ([x], [x]) | keep | pause-inventory/escape-asks-in-ball |
| 31 | 318 | the pocket tooltip is on top while the prompt asks ([x] points covered) | keep | pause-inventory/pocket-tooltip-while-asking (tooltipProblems) |
| 32 | 319 | tooltips use Michroma ([x]) | keep | pause-inventory/pocket-tooltip-while-asking |
| 33 | 327 | No brings the buttons back, the pulse stops | keep | pause-inventory/no-and-resume-ask |
| 34 | 333 | Resume with items in the pocket asks | keep | pause-inventory/no-and-resume-ask |
| 35 | 336 | Esc answers No | keep | pause-inventory/no-and-resume-ask |
| 36 | 341 | a click picks the item up | keep | pause-inventory/click-give-swaps |
| 37 | 342 | the ghost follows the pointer | keep | pause-inventory/click-give-swaps |
| 38 | 345 | a second click on a teammate gives it; its old item takes the pocket slot | keep | pause-inventory/click-give-swaps |
| 39 | 349 | the swap keeps the effects exact (Choice Band on, Quick Claw off) | keep | pause-inventory/click-give-swaps |
| 40 | 358 | Esc while carrying returns the item, no prompt | keep | pause-inventory/escape-while-carrying |
| 41 | 366 | drag pocket to held slot gives it | rewrite | pause-inventory/drag-pocket-to-held: also checks the Choice Band effect is back exactly (was the item only) |
| 42 | 372 | a drag between pocket slots moves it | keep | pause-inventory/pocket-reorder |
| 43 | 379 | setup: Amulet Coin is on for every member | keep | pause-inventory/run-item-through-pocket (its start state) |
| 44 | 382 | drag a berry into the pocket: the bag gives it up | keep | pause-inventory/berry-through-pocket |
| 45 | 387 | a berry never goes on a Pokemon, the held slot or the run items | keep | pause-inventory/berry-through-pocket |
| 46 | 396 | drag it back to a bought berry slot: the bag holds it again | keep | pause-inventory/berry-through-pocket |
| 47 | 399 | a held item never goes into the berry bag | keep | pause-inventory/berry-through-pocket |
| 48 | 402 | a locked berry slot takes nothing | keep | pause-inventory/berry-through-pocket |
| 49 | 407 | click a run item into the pocket: it leaves the run items and its effect ends for every member | keep | pause-inventory/run-item-through-pocket |
| 50 | 413 | a run item never goes into the berry bag | keep | pause-inventory/run-item-through-pocket |
| 51 | 416 | drag it back to a run slot: carried again, its effect back on exactly | keep | pause-inventory/run-item-through-pocket |
| 52 | 425 | berry, held item and run item share the pocket | keep | pause-inventory/destroy-empties-pocket |
| 53 | 434 | Destroy empties the pocket (berry, held and run item gone, effects off) and resumes ([x]) | keep | pause-inventory/destroy-empties-pocket |
| 54 | 448 | with an empty pocket Esc resumes as before | fold | pause/escape-toggles-pause-menu (Escape closes the menu with nothing in the pocket) |
| 55 | 469 | a second Stone cannot go into an empty run slot while one is carried | keep | pause-inventory/stone-rule-through-pocket |
| 56 | 470 | dropped onto the carried Stone, the two swap | keep | pause-inventory/stone-rule-through-pocket |
| 57 | 476 | no page or console errors[x]: [x] / [x] | fold | the runner fails every test on any page or console error |

One chained run became 17 tests, each with its own setup from a fresh start (most open the menu and move the Choice Band into the pocket first).

## smoke-pause-menu.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 85 | the pause menu module is ready | fold | every pause test: the menu opens only when G.PauseMenu is ready (pause/opening-steps) |
| 2 | 120 | the HUD: the exhausted copy has the down arrow on the active portrait and its roster row only ([x],) | rewrite | pause-detail/exhausted-arrow (the HUD roster read once it is drawn, not after a 300 ms sleep) |
| 3 | 143 | [x] fits the window: [x] at 1280 x 720, [x] at 1920 x 1080 | rewrite | pause/menu-fits-window, end-run/end-run-fits-window, ev-screen/ev-screen-fits-window (one per screen) |
| 4 | 219 | Escape pauses and shows the Poke Ball menu, not the old sheet | keep | pause/opening-steps |
| 5 | 220 | mid-opening: step 1 (dim, closed ball) plays first ([x],) | keep | pause/opening-steps |
| 6 | 221 | the top cap carries the white centre button | keep | pause/opening-steps |
| 7 | 226 | opening takes about 0.23 s ([x] ms, key press included) | rewrite | pause/opening-steps (timed in the page from the key press: OPEN_MS plus up to 100 ms) |
| 8 | 228 | fully open after the opening (steps [x],) | keep | pause/opening-steps |
| 9 | 229 | the run clock is stopped while paused | fold | pause/escape-toggles-pause-menu |
| 10 | 230 | the circle and ball are shown | keep | pause/opening-steps |
| 11 | 231 | buttons: [x], | keep | pause/opening-steps |
| 12 | 232 | all four panels slid in: [x], | keep | pause/opening-steps |
| 13 | 236 | the run HUD steps aside (opacity [x]) | keep | pause/opening-steps |
| 14 | 261 | fully open: no world redraw, no HUD read ([x]) | keep | pause/world-held-still (counted over 15 frames) |
| 15 | 262 | fully open: the run HUD is hidden, not only see-through | keep | pause/world-held-still (counted over 15 frames) |
| 16 | 268 | fully open: the shared grid patterns stay visible ([x]) | keep | pause/world-held-still (counted over 15 frames) |
| 17 | 273 | a resize while open redraws the world ([x]), no HUD read | keep | pause/world-held-still (counted over 15 frames) |
| 18 | 275 | the pause menu stage fits 1600 x 900 ([x]) | rewrite | pause/menu-fits-window (at 1280 x 720, like End Run and the EV screen) |
| 19 | 277 | then the world is held still again ([x]) | keep | pause/world-held-still (counted over 15 frames) |
| 20 | 280 | the pause menu stage is back to 1 at 1920 x 1080 | keep | pause/menu-fits-window |
| 21 | 289 | a setting changed while open redraws the world ([x]) | keep | pause/world-held-still (counted over 15 frames) |
| 22 | 291 | Resume has the focus first | keep | pause/focus-keys-and-hover |
| 23 | 292 | move slot shaped buttons: focus rim green, others white | keep | pause/focus-keys-and-hover |
| 24 | 300 | Down moves the focus to End Run | keep | pause/focus-keys-and-hover |
| 25 | 303 | Down wraps around to Resume | keep | pause/focus-keys-and-hover |
| 26 | 305 | Up wraps to Settings | keep | pause/focus-keys-and-hover |
| 27 | 308 | hover moves the focus | keep | pause/focus-keys-and-hover |
| 28 | 314 | Escape starts the closing, the game still paused | keep | pause/closing |
| 29 | 318 | closing takes about 0.16 s, about twice as fast as opening ([x] ms, key press included) | rewrite | pause/closing (timed in the page: CLOSE_MS plus up to 100 ms) |
| 30 | 322 | the run clock stayed stopped during the closing | rewrite | pause/closing (the clock and pause watched every frame the menu is up) |
| 31 | 324 | once the menu is gone, play resumes | keep | pause/closing |
| 32 | 325 | the run clock runs again | fold | pause/escape-toggles-pause-menu |
| 33 | 326 | the run HUD is back | keep | pause/closing |
| 34 | 328 | after closing: the world draws and the HUD reads again ([x]) | keep | pause/closing |
| 35 | 332 | after closing: the run HUD is visible | keep | pause/closing |
| 36 | 336 | reopened, then closing again | keep | pause/escape-mid-close-reverses |
| 37 | 339 | Escape mid-close turns it around: open again, still paused | keep | pause/escape-mid-close-reverses |
| 38 | 344 | Resume closes the menu and play resumes | keep | pause/resume-button |
| 39 | 351 | Settings opens over the menu | keep | pause/settings-over-menu |
| 40 | 354 | Escape closes Settings and the menu stays open | rewrite | pause/settings-over-menu (read after the closing time, so a menu closing behind Settings fails) |
| 41 | 366 | after the Settings click, Settings has the green focus | keep | pause/enter-presses-focused-button |
| 42 | 368 | main Enter on Resume (after a click) resumes, not the clicked button | keep | pause/enter-presses-focused-button |
| 43 | 372 | number pad Enter on End Run asks once (it stays asking) | keep | pause/enter-presses-focused-button |
| 44 | 382 | main Enter on End Run after a Settings click asks once, Settings stays shut | keep | pause/enter-presses-focused-button |
| 45 | 387 | no menu button holds the page focus | keep | pause/enter-presses-focused-button |
| 46 | 437 | the pause menu: the exhausted copy has the down arrow on its team card and detail portrait, no other card does ([x],) | keep | pause-detail/exhausted-arrow |
| 47 | 443 | the detail panel opens on the Pokemon on the field (slot [x]) | keep | pause-detail/opens-on-field-pokemon |
| 48 | 444 | name and level: [x], Lv [x] | keep | pause-detail/opens-on-field-pokemon |
| 49 | 445 | HP numbers: [x] | keep | pause-detail/opens-on-field-pokemon |
| 50 | 446 | HP bar fill matches current / max ([x] vs [x]) | keep | pause-detail/opens-on-field-pokemon |
| 51 | 450 | bars in the type colours (top [x], bottom [x]) | keep | pause-detail/opens-on-field-pokemon |
| 52 | 454 | stat hex: the level 1 shape and the white growth band | keep | pause-detail/stat-hex-layers |
| 53 | 455 | stat hex (#95, #97): a copy with every upgrade has no yellow band at run start | keep | pause-detail/stat-hex-layers |
| 54 | 459 | stat hex: six labels clockwise from HP | keep | pause-detail/stat-hex-layers |
| 55 | 514 | stat hex corners show the final stats (HP the game number): [x], | keep | pause-detail/stat-hex-corners |
| 56 | 531 | each corner hover reads [x] | keep | pause-detail/stat-hex-corner-tooltips |
| 57 | 535 | every corner tooltip is on top ([x], ) | fold | pause-detail/stat-hex-corner-tooltips (tooltipProblems checks on top) |
| 58 | 544 | every corner tooltip passes the shared checks ([x]: [x], [x]; ) | keep | pause-detail/stat-hex-corner-tooltips |
| 59 | 555 | leaving a corner hides its tooltip | keep | pause-detail/stat-hex-corner-tooltips |
| 60 | 574 | after a catch screen opens and closes, a menu tooltip still shows on top | rewrite | pause-detail/tooltip-after-catch (every shared tooltip check, not only on top) |
| 61 | 592 | with 9999 HP and +100% on Atk and SpA every hex label stays inside its box | keep | pause-detail/stat-hex-label-fit |
| 62 | 617 | side corners: the +X% sits under the number ([x]) | keep | pause-detail/stat-hex-label-fit |
| 63 | 622 | HP (9999, a run bonus) keeps its +X% beside the name ([x]) | keep | pause-detail/stat-hex-label-fit |
| 64 | 633 | at level 1 the hex edge is 300 ([x]) | keep | pause-detail/stat-hex-edge |
| 65 | 634 | the edge number sits in a break of the outer line, midway between HP and Atk | keep | pause-detail/stat-hex-edge |
| 66 | 641 | a tiny level 1 stat is drawn at 10% of the radius ([x]) | keep | pause-detail/stat-hex-edge |
| 67 | 645 | the level 1 shape is in the first type colour | keep | pause-detail/stat-hex-edge |
| 68 | 656 | move list: every move ([x]) | keep | pause-detail/opens-on-field-pokemon |
| 69 | 657 | team panel: [x] cards, [x] empty frames | keep | pause-detail/team-panel |
| 70 | 665 | team panel: no frame behind the cards ([x]) | keep | pause-detail/team-panel |
| 71 | 669 | the shown card has the green portrait stroke | keep | pause-detail/team-panel |
| 72 | 678 | a card bonus adds the yellow layer | keep | pause-detail/stat-hex-layers |
| 73 | 679 | Atk shows the yellow +25% | keep | pause-detail/stat-hex-layers |
| 74 | 711 | a mainline HP of [x]: edge [x], drawn at [x] of the radius | keep | pause-detail/stat-hex-edge |
| 75 | 731 | next arrow shows the next Pokemon ([x]) | keep | pause-detail/switching-pokemon |
| 76 | 732 | its HP bar and numbers follow | keep | pause-detail/switching-pokemon |
| 77 | 739 | previous arrow goes back | keep | pause-detail/switching-pokemon |
| 78 | 742 | Move_Right shows the next Pokemon | keep | pause-detail/switching-pokemon |
| 79 | 745 | Move_Left shows the previous one, wrapping | keep | pause-detail/switching-pokemon |
| 80 | 750 | clicking a team card shows that Pokemon (slot [x]) | keep | pause-detail/switching-pokemon |
| 81 | 753 | clicking an empty frame changes nothing | keep | pause-detail/switching-pokemon |
| 82 | 754 | the menu stays open, the focus untouched ([x] then [x]) | keep | pause-detail/switching-pokemon |
| 83 | 803 | Run Info shows, headed by the run name ([x]) | keep | run-info/empty-run |
| 84 | 804 | Run Info sections in the 91c order ([x], ) | keep | run-info/empty-run |
| 85 | 808 | runinfo('empty'): Faints 0, its two lines hidden | keep | run-info/empty-run |
| 86 | 809 | runinfo('empty'): Statuses inflicted reads None yet | keep | run-info/empty-run |
| 87 | 810 | no record: No record yet, no Next or Pace | keep | run-info/empty-run |
| 88 | 815 | runinfo('full'): Biggest hit names its move ([x]Biggest hit[x]) | keep | run-info/full-run |
| 89 | 820 | runinfo('full'): every status kind shows | keep | run-info/full-run |
| 90 | 824 | Most faints and Time fainted show | keep | run-info/full-run |
| 91 | 828 | the full panel overflows, shows its bar and opens at the top | keep | run-info/scrolling |
| 92 | 839 | dragging the bar scrolls the body (DD1); the header stays put | keep | run-info/scrolling |
| 93 | 845 | it reopens at the top | keep | run-info/scrolling |
| 94 | 850 | the wheel scrolls the body; the header stays put | keep | run-info/scrolling |
| 95 | 854 | runinfo('tie'): Most faints shows the lower slot ([x]Most faints[x]) | keep | run-info/faint-tie |
| 96 | 862 | regionbest({..}): Best reads [x] | keep | run-info/region-best |
| 97 | 863 | Next: [x] | keep | run-info/region-best |
| 98 | 864 | Pace: behind, red ([x]) | keep | run-info/region-best |
| 99 | 872 | regionbest('[x]'): No record yet | rewrite | clear in run-info/empty-run, old in run-info/region-best-old-save |
| 100 | 878 | recordcheck(): a new best, nothing written | keep | run-info/record-check |
| 101 | 883 | recordcheck('write'): this run is the record now | keep | run-info/record-check |
| 102 | 886 | the written record shows | keep | run-info/record-check |
| 103 | 923 | Run Stats box: twelve rows in the 91d order | keep | pause-detail/run-stats-box |
| 104 | 927 | Run Stats Kills is the shown Pokemon's ([x]) | keep | pause-detail/run-stats-box |
| 105 | 928 | a five digit Damage reads compact ([x]) | keep | pause-detail/run-stats-box |
| 106 | 929 | no Run Stats row overflows the 200 px column | keep | pause-detail/run-stats-box |
| 107 | 930 | the box keeps its 200 px and scrolls its rows (Jess, 2026-11-12) | keep | pause-detail/run-stats-box |
| 108 | 934 | Move_Right: the box shows the next Pokemon's run | keep | pause-detail/run-stats-follows-shown |
| 109 | 941 | a team card click: the box shows that Pokemon's run | keep | pause-detail/run-stats-follows-shown |
| 110 | 948 | hovering Statuses lists the kinds ([x]: [x] / ) | keep | pause-detail/statuses-tooltip |
| 111 | 952 | the Statuses tooltip is on top ([x] points covered) | fold | pause-detail/statuses-tooltip (tooltipProblems checks on top) |
| 112 | 985 | Cards Taken keeps its 400 px box ([x]) | rewrite | pause-detail/cards-taken-empty and cards-taken-rows (400 px with and without cards) |
| 113 | 986 | Cards Taken: rows, or "No cards yet." with none | rewrite | pause-detail/cards-taken-empty (a fresh run has none: exactly "No cards yet.", no "or") |
| 114 | 1001 | Cards Taken lists takenBy's rows ([x]) | keep | pause-detail/cards-taken-rows |
| 115 | 1002 | Cards Taken: Vitamins by the vitamin's name, with its pick count | keep | pause-detail/cards-taken-rows |
| 116 | 1003 | no Cards Taken row overflows the column (long names wrap) | keep | pause-detail/cards-taken-rows |
| 117 | 1004 | the cards change at least one of the shown Pokemon's moves | rewrite | pause-detail/move-tooltip-cards-line (all three moves named as changed) |
| 118 | 1013 | the move tooltip's cards line shows every change ([x]) | rewrite | pause-detail/move-tooltip-cards-line (every changed move, not only the first) |
| 119 | 1038 | the [x] tooltip in Cards Taken is on top | fold | pause-detail/card-row-tooltips (tooltipProblems checks on top) |
| 120 | 1039 | the [x] tooltip passes the shared checks ([x], ) | keep | pause-detail/card-row-tooltips |
| 121 | 1043 | hovering [x] in Cards Taken shows its real number ([x]) | rewrite | pause-detail/card-row-tooltips (Growl and a team of three make both rows show; the old check skipped a missing row) |
| 122 | 1071 | the last move's tooltip shows ([x]) | keep | pause-detail/last-move-tooltip |
| 123 | 1075 | the last move's tooltip is on top, the team cards under it ([x] covered) | fold | pause-detail/last-move-tooltip (tooltipProblems checks on top) |
| 124 | 1079 | the last move's tooltip passes the shared checks ([x], ) | keep | pause-detail/last-move-tooltip |
| 125 | 1090 | scrolling the move list hides its tooltip | delete | the move list holds at most four moves and never overflows, so the old check (run only when it did) never ran |
| 126 | 1110 | every move tooltip shows its class icon, loaded ([x], [x] moves) | rewrite | pause-detail/move-class-icons (Water Gun, Tackle and Growl named) |
| 127 | 1147 | Physical, Special and Status each get their own class icon ([x] [x], ) | rewrite | pause-detail/move-class-icons (the three classes through the real tooltips, not G.Sheet.detailOf) |
| 128 | 1153 | the old Team sheet shows the class icon on every move ([x] / [x]) | delete | the old Team sheet shows only when the pause menu fails to load, or in co-op (deferred) |
| 129 | 1208 | [x]: End Run asks | keep | end-run/ask-slides-into-ball |
| 130 | 1209 | [x]: Resume and Settings left by opposite sides (Settings to [x]the right[x]the left) | keep | end-run/ask-slides-into-ball |
| 131 | 1219 | [x]: End and No sit side by side in Settings' row, inside the ball | keep | end-run/ask-slides-into-ball |
| 132 | 1223 | [x]: No has the focus | keep | end-run/ask-slides-into-ball |
| 133 | 1229 | [x]: Resume and Settings are back | keep | end-run/ask-answered-no |
| 134 | 1230 | [x]: End and No went back out the side they came in by | keep | end-run/ask-answered-no |
| 135 | 1234 | [x]: End Run has the focus | keep | end-run/ask-answered-no |
| 136 | 1236 | [x]: still paused, the menu still open | keep | end-run/ask-answered-no |
| 137 | 1240 | End: red rim, plain body | keep | end-run/ask-slides-into-ball |
| 138 | 1241 | No focused: still a white rim, body the dark shade of white | keep | end-run/ask-slides-into-ball |
| 139 | 1248 | Move_Left moves the focus to End | keep | end-run/ask-focus-keys |
| 140 | 1249 | End focused: still a red rim, body the dark red | keep | end-run/ask-focus-keys |
| 141 | 1253 | No unfocused: white rim, plain body | keep | end-run/ask-focus-keys |
| 142 | 1255 | Up does nothing while asking | keep | end-run/ask-focus-keys |
| 143 | 1257 | Move_Right moves the focus back to No | keep | end-run/ask-focus-keys |
| 144 | 1277 | the side is picked at random (both seen) | rewrite | end-run/ask-side-random (Math.random set low, then high; no 12 random tries) |
| 145 | 1287 | the run holds 5 whole HP EVs and a copy to give them to | keep | end-run/quit-screen |
| 146 | 1292 | End ends the run, the menu is gone (state [x]) | rewrite | end-run/quit-screen (the state exactly over) |
| 147 | 1296 | no popup was used | keep | end-run/quit-screen |
| 148 | 1318 | End Run: "EXPEDITION OVER" in Michroma | keep | end-run/quit-screen |
| 149 | 1322 | a quit offers Run Review and Return Home, no EVs ([x], ) | keep | end-run/quit-screen |
| 150 | 1326 | End Run: Run Review has the focus first | keep | end-run/quit-screen |
| 151 | 1327 | End Run: the old results card stays hidden, the run HUD hides | keep | end-run/quit-screen |
| 152 | 1330 | End Run: Esc does nothing | keep | end-run/quit-screen-keys |
| 153 | 1332 | End Run: Move_Right moves the focus | keep | end-run/quit-screen-keys |
| 154 | 1334 | End Run: Move_Left moves it back | keep | end-run/quit-screen-keys |
| 155 | 1352 | [x]: Run Review opens over the hidden results | keep | run-review/opens-read-only |
| 156 | 1356 | [x]: the ball holds one button, Back ([x], ) | keep | run-review/opens-read-only |
| 157 | 1364 | Run Review: no Run Inventory | keep | run-review/opens-read-only |
| 158 | 1365 | Run Review: Run Info shows the run ([x] rows) | keep | run-review/opens-read-only |
| 159 | 1366 | Run Review: the detail and team panels ([x] cards) | keep | run-review/opens-read-only |
| 160 | 1370 | Run Review: nothing accepts an item ([x] places) | keep | run-review/opens-read-only |
| 161 | 1372 | Run Review: a move tooltip shows in the shared layer ([x]) | keep | run-review/opens-read-only |
| 162 | 1376 | Run Review: Move_Right shows the next Pokemon | keep | run-review/opens-read-only |
| 163 | 1383 | [x] goes back to the End Run screen | keep | run-review/back-returns |
| 164 | 1394 | End Run comes back as it was ([x], ) | keep | run-review/back-returns |
| 165 | 1401 | Return Home (Enter) goes back to the menu (state [x]) | keep | end-run/quit-screen-keys |
| 166 | 1415 | the next run's pause menu is the full one ([x], , [x] places) | keep | run-review/next-run-full-menu |
| 167 | 1456 | the second run has copies in team slots 0, 1 and 3 ([x] ) | keep | ev-screen/fall-offers-learn |
| 168 | 1471 | a fall with EVs offers Learn from the Loss ([x], ) | keep | ev-screen/fall-offers-learn |
| 169 | 1525 | Learn from the Loss opens the EV screen; the old one is gone | keep | ev-screen/fall-offers-learn |
| 170 | 1530 | EV screen: six circles, three empty ([x] empty) | keep | ev-screen/layout |
| 171 | 1531 | EV screen: x / 510 under each copy ([x], ) | keep | ev-screen/layout |
| 172 | 1535 | EV screen: all six rows in the hex order ([x], ) | keep | ev-screen/layout |
| 173 | 1539 | EV screen: the left column is the bank ([x] ) | keep | ev-screen/layout |
| 174 | 1544 | EV screen: white 250, no yellow yet, - grey with nothing added | keep | ev-screen/layout |
| 175 | 1548 | EV screen: + greys at 252 in a stat, not in the others | keep | ev-screen/layout |
| 176 | 1552 | EV screen: every + greys on a copy at 510 | keep | ev-screen/layout |
| 177 | 1556 | EV screen: + greys in a stat with nothing left | keep | ev-screen/layout |
| 178 | 1560 | EV screen: an empty slot has no buttons | keep | ev-screen/layout |
| 179 | 1562 | EV screen: + keeps the white 250, shows a yellow +1 and takes 1 from what is left | keep | ev-screen/plus-and-minus |
| 180 | 1566 | EV screen: x / 510 counts the add; - wakes up | keep | ev-screen/plus-and-minus |
| 181 | 1568 | EV screen: + greys once the cell reaches 252 | keep | ev-screen/plus-and-minus |
| 182 | 1570 | EV screen: Shift-click gives 10, cut to the 3 left ([x]) | keep | ev-screen/plus-and-minus |
| 183 | 1574 | EV screen: nothing left in HP greys every HP + | keep | ev-screen/plus-and-minus |
| 184 | 1584 | EV screen: holding + repeats until Attack runs out ([x]) | rewrite | ev-screen/hold-repeats (held until Attack runs out, then exactly +3) |
| 185 | 1589 | EV screen: - takes one back | keep | ev-screen/plus-and-minus |
| 186 | 1590 | EV screen: Learn has the focus first | keep | ev-screen/keys |
| 187 | 1592 | EV screen: Esc does nothing | keep | ev-screen/keys |
| 188 | 1594 | EV screen: Move_Right moves the focus | keep | ev-screen/keys |
| 189 | 1596 | EV screen: Move_Left moves it back | keep | ev-screen/keys |
| 190 | 1600 | Learn with 3 EVs left asks first ([x]) | rewrite | ev-screen/learn-asks-with-evs-left (exactly 8 left after giving 2) |
| 191 | 1607 | Learn: Cancel stays, with what was given | keep | ev-screen/learn-asks-with-evs-left |
| 192 | 1640 | Learn: the toast says Lessons Learned, Returning Home in Michroma ([x]) | keep | ev-screen/learn-saves |
| 193 | 1647 | the shared toast: the grey.panel body and the teal.base rim ([x], [x]) | rewrite | toast/tones (on G.UI.toast directly, not through Learn) |
| 194 | 1653 | Learn: the EV screen stays up during the toast | keep | ev-screen/learn-saves |
| 195 | 1655 | Learn saved exactly the adds, before the toast ends ([x]) | keep | ev-screen/learn-saves |
| 196 | 1673 | during the toast a + press and a Go Home click do nothing ([x]) | keep | ev-screen/learn-saves |
| 197 | 1680 | Learn: home after about 2 s ([x] ms, state [x]) | keep | ev-screen/learn-saves |
| 198 | 1694 | the shared toast's bad tone keeps the shape with the red edge ([x]) | keep | toast/tones |
| 199 | 1705 | the toast is centred while it pops in ([x] px off) | keep | toast/centred-pop-in |
| 200 | 1723 | the third run gives 1 HP on the EV screen | fold | ev-screen/go-home (the +1 given is read in it) |
| 201 | 1727 | Go Home always asks ([x]) | keep | ev-screen/go-home |
| 202 | 1730 | Go Home: Cancel stays | keep | ev-screen/go-home |
| 203 | 1736 | Go Home: Yes goes home (state [x]) | keep | ev-screen/go-home |
| 204 | 1738 | Go Home saved nothing ([x]) | keep | ev-screen/go-home |
| 205 | 1744 | no page or console errors[x]: [x] / [x] | fold | the runner fails any test on a page or console error |

Added: `pause/menu-fits-window` beside its End Run and EV screen twins; `toast/` holds the shared toast's own checks (#209 builds on them). Shared steps: `lib/pause-menu.js`, `lib/pause-detail.js`, `lib/run-info.js`, `lib/end-run.js`, `lib/ev-screen.js`; `lib/setup.js` gained `tapKey` (a key held over two frames, since the menus read G.Input.tap once a frame) and `openPauseMenu`. `smoke-tooltip-checks.js` hoverTooltip now lets the scroll of scrollIntoView land before the mouse arrives. Found while migrating: `hud/boss/heal-grows-fill` failed about 2 runs in 3 (its settle read could pass before the half bar was drawn, and the player's hits and the leader's Life Orb cut the bar); fixed in the test. `pause-inventory/click-give-swaps` failed once in a full run: under load the menu's panels were still sliding when a drag aimed at a slot, so `openPauseMenu` now also waits for the slide-in transitions to end (`isPauseMenuSettled`).

## smoke-pause.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 85 | off by default | fold | pause/quiet-pause-escape: quietPause() returning true proves it was off |
| 2 | 88 | off: Escape pauses and opens the pause menu (state [x]) | rewrite | pause/escape-toggles-pause-menu (one expected state after Escape) |
| 3 | 89 | off: the run clock is stopped while paused | rewrite | pause/escape-toggles-pause-menu |
| 4 | 92 | off: Escape again closes the menu and resumes (state [x]) | rewrite | pause/escape-toggles-pause-menu (one expected state after Escape again) |
| 5 | 93 | off: the run clock runs again | rewrite | pause/escape-toggles-pause-menu |
| 6 | 96 | quietPause() with no argument turns it on | keep | pause/quiet-pause-escape |
| 7 | 99 | on: Escape pauses with no screen open (state [x]) | rewrite | pause/quiet-pause-escape (one expected state) |
| 8 | 100 | on: the run clock is stopped while paused | rewrite | pause/quiet-pause-escape |
| 9 | 103 | on: Escape again resumes, still no screen (state [x]) | rewrite | pause/quiet-pause-escape |
| 10 | 104 | on: the run clock runs again | rewrite | pause/quiet-pause-escape |
| 11 | 107 | quietPause(false) turns it off | keep | pause/quiet-pause-escape |
| 12 | 110 | off again: Escape opens the pause menu | keep | pause/quiet-pause-escape |
| 13 | 113 | no page or console errors[x]: [x] / [x] | fold | the runner fails every test on any page or console error |


Added: `pause/pause-menu-look` (the open pause menu against its approved image) and `boot/boots-on-file` (dev.html on file:// boots clean; it found the font preload bug, fixed 2026-12-01).

## smoke-run-trace.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 125 | run 1 opens with a format 2 start row | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 2 | 126 | the start row lists the team (species, moves, upgrades) and the region | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 3 | 130 | Mantyke beside Remoraid meets an evolution flag: an evo:ready row | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 4 | 234 | light rows every 10 s of run clock ([x]) | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 5 | 238 | heavy rows every 60 s ([x]) | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 6 | 239 | light rows carry each member, enemies alive and PokeCoins picked up | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 7 | 259 | an event row: [x] | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 8 | 261 | the faint row names the attacker and its class ([x]) | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 9 | 265 | a reroll records its new hand as an offer | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 10 | 272 | every picked card was in an offer row | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 11 | 277 | the card offer lists its options ([x]) | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 12 | 278 | the item pickup is a row; the coin shows in coinsPicked | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 13 | 283 | a gym row: won against Brock | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 14 | 284 | the gym row counts a swap and a dodge for each side ([x]) | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 15 | 288 | the gym row carries the fight readout | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 16 | 289 | a shop pair row and a visit row | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 17 | 291 | the purchase counts on the visit with its item id | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 18 | 295 | run 1 ends with reason quit | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 19 | 296 | the payout row closes the run | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 20 | 299 | the PokeCoin parts times the multiplier equal the total ([x]) | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 21 | 303 | the held catch is lost on the quit | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 22 | 304 | friendship and fatigue for both members | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 23 | 305 | the run candy total (the gym win pays one) | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 24 | 309 | per member, per-move damage plus "other" equals the damage record | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 25 | 318 | most damage is credited to a move ([x]%) | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 26 | 322 | casts and hits are counted per move | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 27 | 356 | run 2: the lost gym fight has its row (result lost) | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 28 | 357 | run 2 ends with reason fall | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 29 | 378 | run 3 ends through the crash path with reason crash | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 30 | 392 | the dashboard reads the three traces | delete | the telemetry dashboard is a dev tool (rule 3; Jess, 2026-12-01) |
| 31 | 393 | 1 PokeCoins: one row per run | delete | the telemetry dashboard is a dev tool (rule 3; Jess, 2026-12-01) |
| 32 | 394 | 2 Shop pairs: arrival and Silver | delete | the telemetry dashboard is a dev tool (rule 3; Jess, 2026-12-01) |
| 33 | 395 | 3 Moves: damage by move | delete | the telemetry dashboard is a dev tool (rule 3; Jess, 2026-12-01) |
| 34 | 396 | 4 Run ends: quit, fall, crash ([x]) | delete | the telemetry dashboard is a dev tool (rule 3; Jess, 2026-12-01) |
| 35 | 400 | 5 Upgrades: offers and picks | delete | the telemetry dashboard is a dev tool (rule 3; Jess, 2026-12-01) |
| 36 | 414 | the XP boost is off by default | rewrite | dev-gate/xp-boost-off-by-default: reads the multiplier (1) inside the window, not the switch alone |
| 37 | 418 | the start row records the XP boost as off by default | delete | the run trace is a ?dev tool (rule 3, decision 2026-12-01-213-smoke-tests-four-rules; Jess, 2026-12-01: shipped-game checks only) |
| 38 | 419 | G.Debug.xpBoost(true) turns it on | delete | G.Debug.xpBoost switched on is a ?dev tool (rule 3; Jess, 2026-12-01) |
| 39 | 429 | switched on: a kill before 3:00 gets x2 (x[x] at [x] s) | delete | G.Debug.xpBoost switched on is a ?dev tool (rule 3; Jess, 2026-12-01) |
| 40 | 433 | the next run is traced with the boost on | delete | G.Debug.xpBoost switched on is a ?dev tool (rule 3; Jess, 2026-12-01) |
| 41 | 434 | the "XP boost" banner shows when it is on | delete | G.Debug.xpBoost switched on is a ?dev tool (rule 3; Jess, 2026-12-01) |
| 42 | 435 | switched back off: no boost before 3:00 again | delete | G.Debug.xpBoost switched on is a ?dev tool (rule 3; Jess, 2026-12-01) |
| 43 | 450 | no ?dev: runTrace refuses | keep | dev-gate/run-trace-off |
| 44 | 451 | no ?dev: nothing is traced while a run plays | keep | dev-gate/run-trace-off |
| 45 | 452 | no ?dev: xpBoost refuses and the boost stays off | keep | dev-gate/xp-boost-refused |
| 46 | 460 | no page or console errors[x]: [x] / [x] | fold | the runner fails every test on any page or console error |

Jess, 2026-12-01: only the checks that guard the shipped game stay (3 tests in tools/smokes/dev-gate/, loaded without ?dev through the new devTools: false test option). The trace, the dashboard and the boost switch are dev tooling.

## smoke-status-fx.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 157 | burn sits on the feet (bottom centre of the flame on the ground point) | keep | status-fx/enemy-status-places |
| 2 | 158 | confusion floats above the head | keep | status-fx/enemy-status-places |
| 3 | 159 | freeze is centred on the body (halfway between feet and head) | keep | status-fx/enemy-status-places |
| 4 | 160 | trap is centred on the body | keep | status-fx/enemy-status-places |
| 5 | 165 | on a shared spot the major draws on top of the minor (trap then freeze, every frame) | rewrite | status-fx/major-draws-over-minor: exact alternating list, and at least one frame drawn |
| 6 | 174 | three raised stats: Attack, Defense and Speed streaks, evenly round a 3 px circle on the body | keep | status-fx/stat-streaks |
| 7 | 178 | no ring for stages a Pokemon already had | keep | status-fx/stat-streaks |
| 8 | 190 | a gained stage plays the blue ring at the feet | keep | status-fx/stage-ring |
| 9 | 191 | the ring is drawn before (under) the sprite | keep | status-fx/stage-ring |
| 10 | 194 | the ring plays once (gone after its 1.5 s) | keep | status-fx/stage-ring |
| 11 | 201 | your confusion floats above your head | keep | status-fx/player-head-stack |
| 12 | 208 | above the head, bottom to top: drowsy, daze, confusion | keep | status-fx/player-head-stack |
| 13 | 209 | no 3-letter status pills drawn on the canvas | keep | status-fx/player-head-stack |
| 14 | 219 | character panel chips: the major first, then the minors ([x],) | keep | status-fx/status-chips |
| 15 | 223 | a minor chip is hollow: its text takes the rim colour | rewrite | status-fx/status-chips: every minor's exact rim colour (was only the first minor's) |
| 16 | 224 | the major chip keeps its white text | keep | status-fx/status-chips |
| 17 | 281 | statuses on a dense wave cost no visible frame rate | keep | status-fx/dense-wave-frame-rate, tagged serial (a timing test runs alone) |
| 18 | 283 | no page errors[x]: [x] / [x] | fold | the runner fails every test on any page or console error (the old check only watched page errors and status sheet requests) |

The sheets-loaded wait is now a real condition (every scene sheet drawn) instead of a 600 ms sleep. The --shots option (screenshots to a folder) is dropped; a look test can replace it if Jess wants one.

## smoke-team-menu-keys.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 87 | the keys start on slot 1 ([x]) | rewrite | team-menu/arrows-left-right (start of the exact path; the old wake-up press is not needed, the menu opens on slot-0) |
| 2 | 89 | Left from slot 1 lands on its Level Up ([x]) | keep | team-menu/arrows-left-right |
| 3 | 91 | Right from Level Up goes back to slot 1 ([x]) | keep | team-menu/arrows-left-right |
| 4 | 93 | Right from slot 1 goes into the grid ([x]) | rewrite | team-menu/arrows-left-right: exact, the grid's first cell (was any copy or dex cell) |
| 5 | 95 | Left from the grid comes back to a slot ([x]) | rewrite | team-menu/arrows-left-right: exact, slot-0 (was any slot) |
| 6 | 99 | Down from Level Up stays in the slot column ([x]) | rewrite | team-menu/arrow-down-slot-column: exact path favorite-0 then levelup-1 (was any of four) |
| 7 | 121 | a selected species not caught keeps its silhouette and shows the selected look ([x]) | keep | team-menu/pokedex-uncaught-silhouette |
| 8 | 126 | no console or page errors[x]: [x] / [x] | fold | the runner fails every test on any page or console error |

## smoke-team.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 122 | start: a team of 3 in slots 1 to 3 ([x]) | keep | team/start-shared-stores |
| 2 | 123 | start: stages, cards, run items, dodges and berries are one shared object[x] (not: [x] )[x] | keep | team/start-shared-stores |
| 3 | 128 | start: slot 1 leads, lock 0, player is roster[activeIndex] | keep | team/start-shared-stores |
| 4 | 129 | refused: swapping to the slot already on the field | keep | team/swap-refusals |
| 5 | 130 | refused: swapping to a fainted member | keep | team/swap-refusals |
| 6 | 131 | refused: swapping in the air (Fly) | keep | team/swap-refusals |
| 7 | 132 | refused: swapping while trapped | keep | team/swap-refusals |
| 8 | 133 | refusals leave the field and the lock alone | keep | team/swap-refusals |
| 9 | 157 | manual swap: slot 2 takes the field, player is roster[activeIndex] | keep | team/manual-swap-carries |
| 10 | 158 | manual swap: kills, bosses, coins, XP and level carry ([x]) | keep | team/manual-swap-carries |
| 11 | 159 | manual swap: unspent links carry ([x]) | keep | team/manual-swap-carries |
| 12 | 160 | manual swap: position and aim carry | keep | team/manual-swap-carries |
| 13 | 161 | manual swap: 0.5 s i-frames on the incoming member ([x]) | rewrite | team/manual-swap-carries: exact 0.5 (read in the swap tick; was at least 0.5) |
| 14 | 162 | manual swap: 5 s lock, the HUD reads [x] / [x] | keep | team/manual-swap-carries |
| 15 | 163 | manual swap: the dodge charges are the same object, not refilled | keep | team/manual-swap-carries |
| 16 | 172 | lock: about 4 s left after 1 s, a swap is refused ([x]) | keep | team/swap-lock-refuses, tagged serial (real-time countdown) |
| 17 | 180 | keys: the slot 3 key swaps to slot 3 and locks ([x], [x]) | rewrite | team/slot-key-swaps: from a fresh start, no 5 s wait for the earlier lock to run out |
| 18 | 203 | faint: the LOWEST living slot (1) comes in, not the next one ([x]) | keep | team/faint-swap |
| 19 | 204 | faint: the swap lock clears ([x]) | keep | team/faint-swap |
| 20 | 205 | faint: i-frames on the incoming member ([x]) | keep | team/faint-swap |
| 21 | 206 | faint: unspent links and run progress carry ([x], [x]) | keep | team/faint-swap |
| 22 | 207 | faint: slot 3 stays fainted, the run goes on | keep | team/faint-swap |
| 23 | 213 | keys: the previous key skips the fainted slot 3 and swaps to slot 2 ([x]) | keep | team/previous-key-skips-fainted (own setup: slot 3 marked fainted) |
| 24 | 247 | bond: the screen offers the link to a benched member | keep | team/bond-on-bench |
| 25 | 248 | bond: the benched member gets the bond group | keep | team/bond-on-bench |
| 26 | 249 | bond: one link spent of two, never two ([x]) | keep | team/bond-on-bench |
| 27 | 250 | bond: the game holds for the choice, then plays on | keep | team/bond-on-bench |
| 28 | 271 | bench: poison faints a benched member ([x]) | keep | team/bench-poison-faints |
| 29 | 272 | bench: the "fainted on the bench" toast shows | keep | team/bench-poison-faints |
| 30 | 273 | bench: the member on the field is untouched | keep | team/bench-poison-faints |
| 31 | 289 | Re-Do: the whole team is back at full HP | keep | team/redo-revives-once |
| 32 | 290 | Re-Do: resumes on the last to faint (slot 2), not slot 1 ([x]) | keep | team/redo-revives-once |
| 33 | 291 | Re-Do: lock cleared, i-frames, run progress kept | keep | team/redo-revives-once |
| 34 | 306 | wipe: the run ends (Re-Do is not used twice) | keep | team/redo-revives-once (the second wipe ends the run) |
| 35 | 308 | no console or page errors[x] [x] [x] | fold | the runner fails every test on any page or console error |

One chained run became ten tests, each with its own short setup (the old steps depended on the ones before).

## smoke-ui.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 95 | [x]: every move icon is drawn ([x]) | keep | moves/icons-and-badges |
| 2 | 100 | [x]: the family badge shows exactly when MoveInfo gives one[x] ([x] )[x] | keep | moves/icons-and-badges |
| 3 | 154 | [x]: Team screen move names match MoveInfo over [x] Pokemon[x] ([x], )[x] | rewrite | moves/moves-popup-rows (the drawn rows on 5 species; walking every species through the popup took over 10 s) |
| 4 | 162 | [x]: the menus showed every move in a level-up and egg pool ([x]/[x]; missing [x] [x]) | rewrite | moves/pokedex-move-lists (every species' list read from G.MenuTeamDetail.movesItems, what the popup draws) |
| 5 | 172 | [x]: no retired or TM-only move in the menus[x] ([x] )[x] | rewrite | moves/pokedex-move-lists |
| 6 | 176 | [x]: the Team screen lists its moves with names and icons (up to [x] rows) | rewrite | moves/moves-popup-rows |
| 7 | 183 | [x]: a run starts with 0 Silver, a few kills at most ([x]) | rewrite | move-shop/run-starts-with-no-silver (exactly 0: the test run has no wild spawns) |
| 8 | 189 | [x]: G.Debug.shops() places a Move Trainer and a TM Mart ([x]) | rewrite | move-shop/buildings-placed-and-drawn (G.Shops.debugPlace, the placement rules, then frames drawn) |
| 9 | 265 | [x]: a Move Trainer offer for every move but the held one ([x]) | keep | moves/trainer-offer-cards |
| 10 | 266 | [x]: level-ups offer no New Move card (moves come from the shops) | keep | moves/no-new-move-card |
| 11 | 267 | [x]: every move on the pause sheet ([x]) | delete | the old pause sheet (G.RunUI.showPause) shows only when the pause menu's libraries fail to load, or in co-op (deferred); same ruling as the old Team sheet in smoke-pause-menu. Every move's tooltip and summary: moves/move-tooltips-read-right |
| 12 | 268 | [x]: the pause sheet keeps no title= tip ([x]) | delete | the old pause sheet, as row 11 |
| 13 | 269 | [x]: shop offers and sheet rows read right[x] [x] [x] | rewrite | moves/trainer-offer-cards (the offers) and moves/move-tooltips-read-right (the rows' text through G.Sheet.moveTipOf and summaryOf, what the pause menu shows) |
| 14 | 275 | [x]: routed sheet rows show the folded numbers ([x] moves with numbers) | rewrite | moves/move-tooltips-read-right |
| 15 | 361 | [x]: G.Debug.trainer() opens the Move Trainer and pauses the run | keep | move-shop/trainer-pauses-run |
| 16 | 362 | [x]: picking an offer opens the confirm dialog and buys nothing yet | keep | move-shop/pick-asks-cancel-buys-nothing |
| 17 | 363 | [x]: picks under the open dialog do nothing | keep | move-shop/dialog-blocks-shop |
| 18 | 364 | [x]: Cancel on the dialog buys nothing | keep | move-shop/pick-asks-cancel-buys-nothing (a known failure that passes as its own test) |
| 19 | 365 | [x]: a reroll under the open dialog does nothing | keep | move-shop/dialog-blocks-shop |
| 20 | 366 | [x]: Reroll gives new offers and greys the button with none left | rewrite | move-shop/reroll-new-offers (Reroll clicked until greyed, each one changing the offers; a known failure) |
| 21 | 367 | [x]: Buy fills a free slot and keeps the active slot | keep | move-shop/buy-fills-free-slot (a known failure: the old loop picked offers that had left the list) |
| 22 | 368 | [x]: with 4 slots full a purchase goes to the forget step | keep | move-shop/forget-step-cancel (a known failure, same cause) |
| 23 | 369 | [x]: Cancel on the forget step changes nothing | keep | move-shop/forget-step-cancel |
| 24 | 370 | [x]: Cancel on the forget confirm returns to the forget list | keep | move-shop/forget-confirm-cancel (a known failure, same cause) |
| 25 | 371 | [x]: picking a slot and Buy replaces that move | rewrite | move-shop/forget-replaces-move (exactly one slot changes, to the offer picked; a known failure) |
| 26 | 372 | [x]: Leave closes the shop and the run goes on | keep | move-shop/leave-resumes-run (a known failure, same cause) |
| 27 | 373 | [x]: G.Debug.mart() opens the TM Mart, and it closes again | rewrite | move-shop/tr-shop-opens-and-closes (one TR the Pokemon can learn is bought, then Leave; a known failure: the old check picked TRs Squirtle cannot learn) |
| 28 | 374 | [x]: an open shop holds back the bond screen | keep | move-shop/bond-waits-for-leave |
| 29 | 375 | [x]: the held bond opens right after Leave | keep | move-shop/bond-waits-for-leave (a known failure, same cause as row 21) |
| 30 | 377 | [x]: no console or page errors[x] [x] [x] | fold | every test: the runner fails a test on any page or console error |
| 31 | 432 | [x]: the movement keys move the Main Menu cursor as the arrows do ([x] > ) | keep | main-menu/movement-keys-like-arrows |
| 32 | 444 | [x]: the Main Menu rows stop at the edges (Up from Play: [x], Down from Settings: [x]) | keep | main-menu/rows-stop-at-edges |
| 33 | 457 | [x]: Left and Right leave the Main Menu row cursor where it is ([x]) | keep | main-menu/left-right-do-nothing |
| 34 | 466 | [x]: the Main Menu rows read in English ([x], ) | keep | main-menu/rows-in-english |
| 35 | 483 | [x]: Space and Enter each select the Main Menu row, Play opens the picker ([x]) | keep | main-menu/space-and-enter-select |
| 36 | 503 | [x]: with the mouse only the row under the pointer is lit (on: [x], off: [x]) | keep | main-menu/mouse-lights-row-under-pointer |
| 37 | 529 | [x]: the picker keeps a movement key (keys that passed it: [x]) | keep | region/picker-keeps-movement-keys |
| 38 | 537 | [x]: Enter on the region card starts the run | keep | region/enter-starts-run |
| 39 | 543 | [x]: picking a region closes the picker | keep | region/enter-starts-run |
| 40 | 549 | [x]: Space in a run does not start a new run | keep | region/run-keys-start-no-new-run |
| 41 | 550 | [x]: Space in a run dodges | keep | region/run-keys-start-no-new-run |
| 42 | 553 | [x]: Enter in a run does not start a new run | keep | region/run-keys-start-no-new-run |
| 43 | 564 | [x]: the picker reopens after a run and Esc closes it | keep | region/picker-again-after-run |
| 44 | 569 | [x]: a second run starts from the picker | keep | region/picker-again-after-run |
| 45 | 570 | [x]: no console or page errors[x] [x] [x] | fold | every test: the runner fails a test on any page or console error |
| 46 | 617 | [x]: the PokeSwarm title fits inside the login box | keep | login/title-and-font |
| 47 | 618 | [x]: the login screen shows on a first launch | keep | login/title-and-font (lib/first-launch.js: storage emptied and the page reloaded) |
| 48 | 619 | [x]: the login title reads PokeSwarm ([x]) | keep | login/title-and-font |
| 49 | 620 | [x]: the login title uses the menu title font, Michroma ([x]) | keep | login/title-and-font |
| 50 | 621 | [x]: the Michroma face is loaded (#37) | keep | login/title-and-font |
| 51 | 622 | [x]: no stylesheet names Korataki (#37, personal-use licence) | keep | login/title-and-font |
| 52 | 623 | [x]: no PokeSurvivor name, subtitle or official-site line | keep | login/title-and-font |
| 53 | 628 | [x]: Space types and ArrowLeft moves the cursor in the name field | keep | login/text-fields-take-keys |
| 54 | 633 | [x]: Tab moves from the name to the password | keep | login/text-fields-take-keys |
| 55 | 637 | [x]: no console or page errors[x] [x] [x] | fold | every test: the runner fails a test on any page or console error |
| 56 | 746 | [x]: touching the won Stage 1 opens the catch screen and pauses the run[x] ([x]) | keep | catch/won-rescue-opens-catch |
| 57 | 753 | [x]: it shows "Nature Name", the portrait and a catch band ([x], [x]) | keep | catch/name-portrait-band (the other catch tests open a Bold Bulbasaur by G.Game.openCatch) |
| 58 | 757 | [x]: the band is 2 x bandAccuracy wide and holds the true chance ([x]% in [x]) | keep | catch/name-portrait-band |
| 59 | 761 | [x]: belt 1 holds every ball and shows 1 to 6, belts 2 and 3 are locked ([x] balls, keys [x]/) | keep | catch/one-belt-numbered |
| 60 | 770 | [x]: Pokemon owned shows every copy of the species in the box ([x]) | fold | catch/opens-with-owned-faces (one face per owned copy, from smoke-catch-detail) |
| 61 | 796 | [x]: the window is panel.clean and a belt tall; the two-type rim holds both types (dithered, no gradient); three belts of six wells; the selected ball's well is selected ([x]) | keep | catch/window-look (still red: the window is 2 px short of a belt plus 20 px at both ends; fix waits for Jess) |
| 62 | 821 | [x]: the arrow keys walk the cursor belt, owned grid (with its side panel), Throw, Let It Go ([x], ) | keep | catch/cursor-walk-by-keys |
| 63 | 828 | [x]: by keys the cursor is cursor.ring on wells and faces, a button shows its own focus, no corners anywhere | keep | catch/cursor-walk-by-keys |
| 64 | 839 | [x]: Esc asks before letting it go, and the ask opens on Keep trying (neutral), Let it go red ([x]) | keep | catch/escape-asks-keep-trying |
| 65 | 848 | [x]: Enter on the opened ask keeps trying: the catch stays open | keep | catch/escape-asks-keep-trying |
| 66 | 873 | [x]: the flee ring waits for the throw to end ([x] mid-throw, 1 miss counted) | keep | catch/miss-empties-slot-fills-ring |
| 67 | 901 | [x]: a miss shows the bad-news toast with the red edge; the panel has no result line ([x]) | keep | catch/miss-toast |
| 68 | 921 | [x]: G.Debug.catchMath() prints the last throw ([x] rows, "[x]") | delete | G.Debug.catchMath() is a dev tool (decision 2026-12-01-213-smoke-tests-four-rules: dev tools get no smoke) |
| 69 | 930 | [x]: Enter on Throw throws the selected ball and leaves its slot empty (a miss) | keep | catch/miss-empties-slot-fills-ring |
| 70 | 934 | [x]: the flee ring fills misses / allowed ([x] at [x]/[x]) | keep | catch/miss-empties-slot-fills-ring |
| 71 | 949 | [x]: a click selects the ball and keeps the same slot element | keep | catch/click-selects-ball |
| 72 | 958 | [x]: a catch shows the news toast with the teal edge ([x]) | keep | catch/double-click-catches |
| 73 | 969 | [x]: a double click throws one ball, the catch is held (not boxed) and the run plays on | keep | catch/double-click-catches |
| 74 | 984 | [x]: a thrown ball only ever shows frames its strip has ([x] frame changes over two throws[x]; outside the strip: [x], [x]) | rewrite | catch/thrown-ball-frames (its own catch: a miss then a catch by Enter) |
| 75 | 995 | [x]: a quit loses the held catch | keep | catch/quit-loses-held-catch |
| 76 | 1002 | [x]: with two belts bought, belt 1 holds six, belt 2 the other [x] and only belt 3 is locked | keep | catch/two-belts |
| 77 | 1019 | [x]: number key 2 throws the ball in belt 1 slot 2 and empties that slot in the save ([x]) | keep | catch/number-key-throws |
| 78 | 1031 | [x]: a team fall places the held catch in the Pokebox | keep | catch/team-fall-boxes-catch |
| 79 | 1032 | [x]: no console or page errors[x] [x] [x] | fold | every test: the runner fails a test on any page or console error |
| 80 | 1112 | [x]: the Shop opens over the Main Menu, which stays shown | keep | shop/opens-over-main-menu |
| 81 | 1113 | [x]: the rail has four tabs ([x], ) | keep | shop/opens-over-main-menu |
| 82 | 1121 | [x]: each tab shows its own pane, alone, and is the one selected tab | keep | shop/opens-over-main-menu |
| 83 | 1148 | [x]: with the mouse no cursor shows, only the green rim of the button under it; a key brings the cursor back | keep | shop/mouse-hides-cursor |
| 84 | 1192 | [x]: sale cards plus owned items cover every team item; the owned grid is 4 across, empties dimmed to whole rows | keep | shop/team-items-cover-every-item |
| 85 | 1207 | [x]: a card Buy moves the item from the sale grid to the owned grid for the price its label shows | keep | shop/card-buy-moves-item (a known failure that passes as its own test, from a save owning no team item) |
| 86 | 1238 | [x]: the Team Items tab shows an Evolution Items block with a card for every evolution item ([x] of [x]) | rewrite | shop/evo-items-block (a known failure: the block also holds the fatigue items since #139 8c, so the test expects both counted kinds, one heading each) |
| 87 | 1255 | [x]: two Buys add two of [x] for twice the price, and its card stays for sale | keep | shop/evo-item-buys-count |
| 88 | 1261 | [x]: the owned panel shows [x] with its count ([x]) | keep | shop/evo-item-buys-count |
| 89 | 1265 | [x]: the saved copy holds the count, so a reload keeps it | keep | shop/evo-item-buys-count |
| 90 | 1281 | [x]: no Team Items card draws its name over its description or its text over its button[x] ([x], )[x] | keep | shop/card-text-no-overlap |
| 91 | 1296 | [x]: the arrows reach the owned [x] square ([x] > ) | keep | shop/arrows-reach-owned-evo-item |
| 92 | 1325 | [x]: each search bar narrows its own grid by name, and clearing it restores it | keep | shop/search-bars-narrow |
| 93 | 1365 | [x]: the mouse over an owned square shows its tooltip after the Tooltip Delay ([x] s), naming the item | keep | shop/owned-tooltip-after-delay |
| 94 | 1373 | [x]: the owned square tooltip passes the shared checks ([x], ) | keep | shop/owned-tooltip-after-delay |
| 95 | 1386 | [x]: moving straight to the next owned square shows its tooltip at once ([x]) | keep | shop/owned-tooltip-warm-window |
| 96 | 1403 | [x]: Esc with a tooltip open closes only the tooltip; the next Esc leaves the Shop | keep | shop/escape-closes-tooltip-first |
| 97 | 1413 | [x]: at Tooltip Delay 0 a hovered tooltip shows at once | keep | shop/owned-tooltip-zero-delay |
| 98 | 1440 | [x]: unaffordable card Buys keep their price and rim, grey their label, and the arrows reach them ([x] > ) | rewrite | shop/unaffordable-card-look (the look on every card; the cursor walked onto the first card Buy) |
| 99 | 1466 | [x]: by keys an owned square shows its tooltip only after the Tooltip Delay ([x] s) | keep | shop/owned-tooltip-by-keys |
| 100 | 1486 | [x]: the cursor on an owned square shows all four corners inside its scroll box | keep | shop/owned-cursor-inside-box |
| 101 | 1509 | [x]: Enter or a click on an unaffordable card Buy toasts "Unable to Afford", asks nothing and spends nothing ([x] / ) | keep | shop/unaffordable-card-refuses |
| 102 | 1549 | [x]: the movement keys move the cursor as the arrows do ([x] > ) | keep | shop/movement-keys-like-arrows |
| 103 | 1574 | [x]: moving down the cards by key shows each whole card; the pane never scrolls (search bars and owned panel unclipped) | keep | shop/cards-scroll-into-view |
| 104 | 1588 | [x]: the sale grid and its bar end level with the bottom of Inventory and Exit ([x]) | keep | shop/team-items-layout |
| 105 | 1613 | [x]: the last card shows whole at the end of the scroll; the owned panel sits inside the pane | keep | shop/team-items-layout |
| 106 | 1651 | [x]: Up goes row by row ([x] > ), the search bar only from the top row | keep | shop/up-to-search-bars |
| 107 | 1666 | [x]: Up from the owned grid's top row goes to its search bar, Down comes back ([x] > ) | keep | shop/up-to-search-bars |
| 108 | 1673 | [x]: Up from the top cards goes to the sale search bar (its green rim, no corners), Down comes back, Enter there starts typing | keep | shop/up-to-search-bars |
| 109 | 1750 | [x]: each pocket grid lights one square per slot owned, dimmed up to the cap | keep | shop/pocket-grids-match-slots |
| 110 | 1769 | [x]: a pocket Buy adds one slot and one lit square for the price its label shows | rewrite | shop/item-pocket-buy (the Team Items slots); the Berry Pocket buy is shop/berry-pocket-buy |
| 111 | 1778 | [x]: the arrows step Berry Buy, Team Items Buy and Exit ([x] > ) | keep | shop/upgrades-keys |
| 112 | 1790 | [x]: Enter on a Buy asks first; No spends nothing | keep | shop/upgrades-keys |
| 113 | 1802 | [x]: a full pocket reads Full, takes the cursor, and Enter toasts "All belt slots are full." and buys nothing | keep | shop/full-pocket-refuses |
| 114 | 1825 | [x]: an unaffordable Buy keeps its price and rim with a greyed label, takes the cursor, and Enter toasts "Unable to Afford" and spends nothing | keep | shop/unaffordable-pocket-refuses |
| 115 | 1915 | [x]: one card per catalog ball in order; an unlocked tier lit with its Buy price, a locked Great or Ultra dimmed with its unlock price, the rest dimmed Unlock; a dimmed card keeps its button, with no coins each one refuses | keep | shop/ball-cards |
| 116 | 1922 | [x]: three belts of six wells; the bought ones hold the save's balls; one Buy, at the next belt's price ([x] balls, [x] locked) | keep | shop/ball-belts |
| 117 | 1972 | [x]: belts packed right ([x] px pad) and numbered [x]; the belt Buy on Exit row, Sell above Exit, labels fit, the scroll bar clear of the cards and the belt Buy ([x], [x], [x], [x], [x]) | keep | shop/ball-tab-layout |
| 118 | 2077 | [x]: each card button sits centred inside its card with its label inside it; every ball is centred on its picture or well by its filled pixels ([x] measured[x]; [x], [x]) | keep | shop/ball-pieces-centred |
| 119 | 2143 | [x]: the arrows reach every ball card, the belt Buy, Sell and Exit[x] (missed [x], )[x] | rewrite | shop/ball-arrows-reach-all (lib/shop.js cursorTo walks to each control; it backs out of an area the way a player does, since Up never leaves one) |
| 120 | 2185 | [x]: by keys a well shows cursor.ring and a button its own focus, neither with corners, the focused bar one colour; with the mouse no ring ([x]) | keep | shop/ball-cursor-look (a known failure: the old walker never reached a well from Sell) |
| 121 | 2216 | [x]: refusing buttons toast why, ask nothing and change nothing ([x] (not reached): [x] / ) | keep | shop/ball-refusals |
| 122 | 2236 | [x]: Enter on Buy adds one ball, in the first empty slot (nothing moves), for the price its card shows, with no question ([x]) | keep | shop/ball-buy-one |
| 123 | 2261 | [x]: Shift+Enter buys 10, drawn across both bought belts ([x] bought, [x] on belt 2) | keep | shop/ball-buy-ten |
| 124 | 2294 | [x]: on a dimmed card the button stays at full strength: an affordable Unlock lit, a ball with no use refused ([x]) | keep | shop/unlock-button-full-strength |
| 125 | 2318 | [x]: Unlock asks nothing, pays the price it showed, and the card turns to Buy at the ball price ([x]) | keep | shop/unlock-pays-once |
| 126 | 2338 | [x]: a belt Buy asks nothing, adds six slots for its price, and the next belt is for sale ([x]) | keep | shop/belt-buy |
| 127 | 2377 | [x]: by keys a ball moves to an empty slot, swaps with a ball, crosses belts, and Esc puts it back with the Shop open ([x] / ) | keep | shop/ball-arrange-by-keys (a known failure, same cause as row 120) |
| 128 | 2427 | [x]: by mouse a click then a click moves a ball, a drag swaps two, a click outside puts it back ([x] / ) | keep | shop/ball-arrange-by-mouse (a known failure: it ran after row 127 failed, on the layout that left) |
| 129 | 2479 | [x]: Sell refuses with nothing held ([x]); by keys, by click and by drag it sells the held ball for its share ([x] [x] / ) | keep | shop/ball-sell (a known failure, same cause as row 120) |
| 130 | 2550 | [x]: six team slots in their own places show the team in order; every portrait is round; the Pokebox grid is four across ([x]) | rewrite | shop/tm-team-panel (a set full team of six, so the slots are checked against known dex numbers) |
| 131 | 2569 | [x]: by keys the selection cursor sits on a portrait (its corners) and the arrows move it along the grid | keep | shop/tm-cursor-on-portraits |
| 132 | 2604 | [x]: the TM cards scroll bar is clear of the cards and of the Pokemon panel ([x] cards; [x], [x]) | keep | shop/tm-scroll-bar-clear |
| 133 | 2615 | [x]: Able to Learn shows exactly the TMs the chosen Pokemon can use ([x] of [x]) | keep | shop/tm-able-to-learn |
| 134 | 2629 | [x]: with Able to Learn off every TM shows, dimmed exactly where it cannot learn it | keep | shop/tm-able-to-learn |
| 135 | 2649 | [x]: Buy asks first; a shift-click skips it, spends exactly the card price ([x]), and the copy learns it for good | keep | shop/tm-buy-learns |
| 136 | 2670 | [x]: a learned TM refuses a second buy ("[x]") and spends nothing | keep | shop/tm-buy-learns |
| 137 | 2686 | [x]: choosing another Pokemon redraws the cards for it ([x] TMs) | keep | shop/tm-able-to-learn |
| 138 | 2715 | [x]: the filter takes two types at once and shows Pokemon of either; Esc closes the list, not the Shop | keep | shop/tm-type-filter |
| 139 | 2736 | [x]: Q and E switch to the tab above and below | keep | shop/q-e-switch-tabs |
| 140 | 2737 | [x]: no tab takes the cursor; it sits on Exit, and Enter there leaves | keep | shop/exit-keys-leave |
| 141 | 2743 | [x]: Esc leaves the Shop for the Main Menu | keep | shop/exit-keys-leave |
| 142 | 2759 | [x]: Inventory, by Enter or a click, leaves the Shop for the Inventory screen | keep | shop/inventory-button |
| 143 | 2763 | [x]: no console or page errors[x] [x] [x] | fold | every test: the runner fails a test on any page or console error |
| 144 | 2834 | [x]: the Inventory opens over the Main Menu with one card per unlocked team item | keep | inventory/opens-with-cards-and-slots |
| 145 | 2838 | [x]: the slot panels: one lit per bought slot, dimmed up to the cap | keep | inventory/opens-with-cards-and-slots |
| 146 | 2849 | [x]: Equip fills the lowest empty slot (slot 1 under a filled slot 2), the save holds it, its card reads Unequip | keep | inventory/equip-and-unequip |
| 147 | 2860 | [x]: Unequip empties only that slot | keep | inventory/equip-and-unequip |
| 148 | 2867 | [x]: pressing a filled slot unequips its item | keep | inventory/equip-and-unequip |
| 149 | 2878 | [x]: with every bought slot full the other cards read Swap, are pressable, and the cursor reaches them | keep | inventory/full-slots-offer-swap |
| 150 | 2892 | [x]: Swap by keys shows "Select a slot to swap.", the cursor starts on slot 1, Enter on a slot swaps the two items | keep | inventory/swap-by-keys |
| 151 | 2916 | [x]: Space starts a swap as Enter does, and the movement keys walk the slots ([x]) | keep | inventory/swap-one-key-set |
| 152 | 2927 | [x]: Esc cancels a swap: the loadout is unchanged and the cursor returns to the Swap | keep | inventory/swap-cancel |
| 153 | 2944 | [x]: with the mouse a click elsewhere cancels a swap, and a click on a slot swaps | keep | inventory/swap-cancel |
| 154 | 2956 | [x]: with one slot bought, Swap swaps with it at once (no slot pick) | keep | inventory/one-slot-swaps-at-once |
| 155 | 2966 | [x]: a second Stone takes the first Stone\'s slot, no slot pick, and toasts "Can only have One Stone equipped." | keep | inventory/one-stone-rule |
| 156 | 2983 | [x]: the search bar narrows the cards by name, and clearing it restores them | keep | inventory/search-narrows |
| 157 | 3021 | [x]: no frame inside the window; cards, slots and Shop sit in it; Exit sits where the Shop's does ([x] / [x]) | keep | inventory/layout-matches-shop |
| 158 | 3033 | [x]: Shop, by Enter, leaves the Inventory for the Shop on Team Items, over the Main Menu | keep | inventory/leaving |
| 159 | 3042 | [x]: Esc with no swap open leaves the Inventory for the Main Menu | keep | inventory/leaving |
| 160 | 3048 | [x]: Exit returns to the Main Menu | keep | inventory/leaving |
| 161 | 3049 | [x]: no console or page errors[x] [x] [x] | fold | every test: the runner fails a test on any page or console error |
| 162 | 3099 | [x]: a negative ask (the default) is clean, opens on its neutral back-out, its confirm red; Enter and Space press the focus, Left then Enter confirms, Esc cancels ([x]) | keep | ask/negative-ask-keys |
| 163 | 3118 | [x]: a positive ask opens on its confirm (green), Right then Enter backs out ([x]) | keep | ask/positive-ask-keys |
| 164 | 3138 | [x]: with the mouse no focus shows; the first Enter only reveals it, the second presses it ([x]) | keep | ask/mouse-hides-focus |
| 165 | 3164 | [x]: an ask opened by mouse shows no focus, an arrow reveals and moves it, the mouse hides it again ([x]) | keep | ask/opened-by-mouse |
| 166 | 3180 | [x]: the input mode, menu cursor and dialog come from js/ui/lib/behavior ([x]) | delete | checks how the input mode, menu cursor and dialog modules are wired together (js/ui/lib/behavior), not anything the player sees; the ask tests cover what that wiring does |
| 167 | 3195 | [x]: a second ask cancels the first and shows itself ([x]) | keep | ask/second-ask-cancels-first |
| 168 | 3211 | [x]: a notice has one neutral button, and the ask ids sit on the dialog ([x]) | keep | ask/notice-one-button |
| 169 | 3215 | [x]: no console or page errors[x] [x] [x] | fold | every test: the runner fails a test on any page or console error |
| 170 | 3259 | [x]: [x] tooltip passes the shared checks ([x], ) | keep | tooltips/pokedex-tooltips (setTeam now marks its members owned, so the Pokedex card shows the move icons) |
| 171 | 3265 | [x]: no local screen keeps a title= tip ([x] / ) | keep | tooltips/no-title-tips |
| 172 | 3290 | [x]: Tooltip Delay is a 0 to 2 s slider in 0.05 s steps at 0.4 s, its value shown ([x] / [x]) | keep | tooltips/delay-slider |
| 173 | 3299 | [x]: no page errors ([x] / ) | fold | every test: the runner fails a test on any page or console error |
| 174 | 3316 | [x]: a saved 1 s loads as 0.4 s once, a 1 s chosen later stays ([x], [x]) | keep | tooltips/old-delay-moves-once |
| 175 | 3352 | [x]: a new guest lands on the starter pick, not the quiz | keep | onboarding/guest-gets-region-pick |
| 176 | 3353 | [x]: 9 region cards in order ([x]) | keep | onboarding/guest-gets-region-pick |
| 177 | 3357 | [x]: each card shows 3 sprites | keep | onboarding/guest-gets-region-pick |
| 178 | 3358 | [x]: Choose is disabled until a region is picked | keep | onboarding/guest-gets-region-pick |
| 179 | 3365 | [x]: picking Johto enables "[x]" | keep | onboarding/choose-johto-sets-team |
| 180 | 3366 | [x]: the info line names the three | keep | onboarding/choose-johto-sets-team |
| 181 | 3382 | [x]: team is Chikorita, Cyndaquil, Totodile ([x]) | keep | onboarding/choose-johto-sets-team |
| 182 | 3383 | [x]: each of the three slots is linked to its own copy | keep | onboarding/choose-johto-sets-team (each slot its own copy, three distinct uids) |
| 183 | 3384 | [x]: Chikorita leads (partner and starter) | keep | onboarding/choose-johto-sets-team |
| 184 | 3385 | [x]: the main menu opens | keep | onboarding/choose-johto-sets-team |
| 185 | 3394 | [x]: a save with a partner skips the starter pick | rewrite | onboarding/partner-skips-pick (G.Flow.afterLogin with a partner in the save; the old reload was vacuous: a guest save is never stored, so the reload came back to the login with the pick hidden either way) |
| 186 | 3398 | [x]: no console or page errors[x] [x] [x] | fold | every test: the runner fails a test on any page or console error |

## smoke-upgrade-popup.js

| # | Line | Check | Verdict | New test or reason |
|---|---|---|---|---|
| 1 | 94 | a team slot with no copy does not open the popup | rewrite | upgrade/no-copy-slot-refuses: asserts slot 2 has no copy first (the old check skipped itself silently when it did) |
| 2 | 100 | a slot's Upgrade opens the popup | keep | upgrade/opens-for-copy |
| 3 | 104 | eleven cards: six base stats, three power, two starting move ([x]) | keep | upgrade/opens-for-copy |
| 4 | 105 | the popup names the copy | keep | upgrade/opens-for-copy |
| 5 | 112 | HP++ at Lv 1: a positive button with the 3-star price ([x]) | keep | upgrade/card-states-at-level-1 |
| 6 | 116 | HP++ pips: two open at band 1, eight locked | keep | upgrade/card-states-at-level-1 |
| 7 | 117 | Critical Hit++ opens one level at band 1 | keep | upgrade/card-states-at-level-1 |
| 8 | 119 | Second Starting Move is locked until the first is bought | keep | upgrade/card-states-at-level-1 |
| 9 | 127 | hovering HP++ shows the HP row in preview ([x]) | keep | upgrade/hover-preview-equals-buy |
| 10 | 136 | after the buy the HP row equals the preview ([x] [x]) | keep | upgrade/hover-preview-equals-buy |
| 11 | 140 | the buy raised HP++ to level 1 | keep | upgrade/hover-preview-equals-buy |
| 12 | 141 | the buy took its price ([x]) | keep | upgrade/hover-preview-equals-buy (exact 50) |
| 13 | 150 | Critical Hit++: the preview equals the row after the buy ([x]) | keep | upgrade/hover-preview-equals-buy |
| 14 | 159 | HP++ above band 1: disabled "Lv 10" ([x]) | rewrite | upgrade/band-cap: levels set directly (HP++ 2, Crit++ 1) instead of bought in a chain |
| 15 | 160 | Critical Hit++ above band 1: "Lv 10" | rewrite | upgrade/band-cap: also checks it is disabled |
| 16 | 169 | Atk++ with 10 coins: the refused look, price kept | keep | upgrade/refused-when-poor |
| 17 | 172 | a refused buy changes nothing | keep | upgrade/refused-when-poor |
| 18 | 183 | Starting Move Choice bought: no button, no shine | keep | upgrade/starting-move-cards |
| 19 | 184 | then Second Starting Move offers its price | keep | upgrade/starting-move-cards |
| 20 | 201 | everything bought: eleven bought cards, no buy button and no shine | keep | upgrade/all-bought |
| 21 | 224 | Enter buys one level of the card under the cursor ([x]) | rewrite | upgrade/enter-buys-under-cursor: exact, one card gains exactly one level |
| 22 | 242 | Enter buys the last level of [x] | keep | upgrade/buying-out-keeps-cursor |
| 23 | 249 | then the cursor moved on: the next Enter buys another card ([x]) | keep | upgrade/buying-out-keeps-cursor |
| 24 | 255 | Esc closes the popup back to the Team menu | keep | upgrade/escape-closes |
| 25 | 265 | one caught team member: no arrows | keep | upgrade/switch-members |
| 26 | 278 | two caught team members: the arrows show | keep | upgrade/switch-members |
| 27 | 281 | the next arrow shows the second member ([x]) | keep | upgrade/switch-members |
| 28 | 284 | the next arrow wraps to the first member | keep | upgrade/switch-members |
| 29 | 287 | Q wraps back to the last member | keep | upgrade/switch-members |
| 30 | 290 | E shows the next member | keep | upgrade/switch-members |
| 31 | 293 | the 2 key shows team slot 2 | keep | upgrade/switch-members |
| 32 | 297 | a buy after switching goes to the member shown | rewrite | upgrade/buy-after-switch: also checks the first member's copy did not gain it |
| 33 | 303 | an empty slot key refuses and keeps the popup | keep | upgrade/switch-members |
| 34 | 306 | no console or page errors[x]: [x] / [x] | fold | the runner fails every test on any page or console error |

The screenshot folder option is dropped; a look test can replace it if Jess wants one. Negative checks (nothing opens, nothing is bought) wait a fixed 200 to 300 ms, since there is no state to wait for when nothing should happen.

## Timing fixes from the work laptop (2026-12-02)

A weaker GPU (AMD laptop, 4 lanes) turned tests red that read a short window a few frames late. Each now waits on the
game, never on wall time, so a slow machine makes a test slower, never red. Result on the laptop: 307 / 307 in 253 s
(slowest test 8.7 s), the look test skipped.

| Test | Was | Now |
|---|---|---|
| status-fx (all five placement tests, lib/status-fx.js) | positions read once after 18 frames, so every icon on an enemy missed together (1 in 4 runs) | each recorded draw carries where every scene entity stood in that draw; a miss says never drawn, or how far off |
| hud/player/shake-off-bar | a fixed 1 s sleep assumed 1 s of game time (the laptop ran 0.2 s) | waits on the paralysis timer itself, all in one page-side step |
| moves/moves-popup-rows | 5 species, over the 10 s limit under load | 1 species (pokedex-move-lists covers every list) |
| team/slot-key-swaps, previous-key-skips-fainted, faint-swap, redo-revives-once, swap-lock-refuses, manual-swap-carries | the lock and i-frames read in a later call (lock 4.32 against a pinned 4.5); swap-lock-refuses slept 1 s of wall time | lib/team.js readTeamWhen reads the first frame it shows; the lock and i-frames are judged against G.Team.SWAP_LOCK and SWAP_IFRAME less the game time that passed (the retune test), never a pinned 5 or 0.5 |
| pause/pause-menu-look | 2,228 faint edge pixels differ between GPUs | look: true; skipped where tools/cache/smokes-machine.json says looks: false (decision 2026-12-02-213-looks-on-the-home-machine-only) |
| pause/opening-steps, pause/closing | a fixed 100 ms slack (six 60 fps frames); 351 ms against 330 on the laptop | lib/pause-menu.js finishedOnTime: six frames of the length the page really drew them, against G.PauseMenu.OPEN_MS and CLOSE_MS |
| hud/map/weather-change | Node read the card one call at a time and missed the 380 ms slide off | the page records every card state each frame from before the change; the exact order is checked, nothing timed |
| end-run/ask-answered-no | the mouse moved off after the click, so Settings slid back under it and took the focus by hover (the game was right) | the pointer rests off the ball first, then No gets a mousedown and a click |

Left as it is (Jess, 2026-12-02): hud/map/weather-end-clear-sky has the same two flaws. It reads the card from Node (it
can miss the slide off), and it pins the card timings (380 ms exit, 0.6 s enter, 2 s hold, 0.7 s fade), which breaks
the retune test. Those timings are private constants in js/ui/hud-map-panel.js, so testing against them needs a game
change (exposing them) or dropping the hold check. It passed on the laptop; revisit if it ever goes red.
