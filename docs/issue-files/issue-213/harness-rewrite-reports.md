# #213 harness rewrite reports (2026-12-02, Quick)

What each parallel batch changed in docs/proposals, written before anything was run. Each report ends with the edits
its batch was least sure of ("Check first"). Batch A (leader-ai) wrote its edits as a script that Quick then applied;
batches B and C rewrote their files whole. Delete this file once the rewrites are run and green.

## Batch A

I couldn't apply any edits. `leader-ai-harness.js` and `leader-ai-mutate.js` are both still unchanged. This session has no file-edit tool (`file_edit` and `run_python_on_device_with_write` came back "Unknown tool"), and `run_python` was refused every time because all sandboxes were busy. Retyping the whole 195 KB harness by hand with `file_write` was too likely to slip a typo into a file nobody can run, so I didn't.

Instead I read both files, `tools/mutate-runner.js` and the retune decision, and wrote every edit as a script in the workspace:
- `tmp/la_edit.py` builds the edited text of both files. It finds each edit by its text and stops if any match is missing or appears twice.
- `tmp/la_apply.py` runs it and checks that no leftovers from the cut checks remain. It then compares bracket counts before and after, checks for em-dashes, writes both files and reads them back to confirm.

To apply it, run `run_python(code=open(WORKSPACE_DIR + '/tmp/la_apply.py').read(), tools=['file_write'])`. If a check fails it writes nothing. If the bracket check fails, a removed message string probably had an unpaired bracket; look at it rather than forcing the write.

**What the script does**

- `docs/proposals/leader-ai-harness.js`:
  - **Cuts, review notes:**
    - section 2: the "seven calls", "one controller per team" and "not IDLE" checks, plus the unused `CALLS`.
    - section 11: "pacing is gone".
    - section 19: the `startRun`/`endRun` and memory-module greps, plus their helpers.
    - 12g, 13a, 13b, 13h and 14l, each whole; the unused `code` helper goes too.
    - 15i: the planner grep and the "old stance" check.
    - 15k overlay, 16e "old swap choice" and "settings gone", all of 16h (dev trace, `G.Debug`, `LA_TRACE`).
    - 17: "every G.LeaderSettings name", the eleven tags, all of 17g, and the 17h overlay noise check.
  - **Cuts, rulings 4 and 7:**
    - section 11: the slice 3 baselines, the `CONF` constants, `LINE_WAIT === 4`, and Misty 0.68 / Brock 0.35 aggression.
    - section 18: the learnRate/predictCap baselines and the authored values.
    - 14a baselines and the 17a constants line.
  - **Reshapes:**
    - section 5: settings Misty doesn't author equal `G.LeaderAI.BASE`.
    - section 12: `aggr()` on a made-up aggression of 0.6, checked against `C.pull`; the Brock ceiling check is folded in.
    - section 20: learnRate is read from each fight, and the expected pattern is built from it.
    - section 22: the "7 per block" check becomes the fight's own `predictCap`.
    - 17d: each of the five settings equals `BASE`.
    - 17h: the snapshot's misjudge equals the settings' misjudge.
    - 15i: `plans > 40` becomes "at least one".
  - **Headers:** stale headers for sections 2, 11, 13, 15i, 19 and 22 are updated.
  - **Clean run:** the file already printed only the summary line on a clean run, so there were no pass lines to remove.
  - **Left alone (listed for later, outside what I was asked to touch):**
    - Section 3 still pins the 5 s lock and 0.5 s i-frames, which is the decision doc's own example.
    - Sections 9, 12, 14, 16 and 21 still use numbers worked out from the baselines (minField 8, dodgeRead 6 of 10, the confidence steps, Misty's lines).
    - 17a to 17c still hold the curve point values.
    - `location '?dev'` is still set at the top, since the game may branch on it when it loads.
  - **Rule D:** the bag, planner and duel random checks (9, 15g, 17e, 22) use the game's own seeded source, which can't be steered, so I left them.
- `docs/proposals/leader-ai-mutate.js`:
  - **Removed:** the `TR` const and its `LA_TRACE` env entry, and the mutants "the AI never calls the trace", "the trace keeps every fight", "the trace keeps only the pick, not the ranking", "the override warning is off", "Misty's aggression is the baseline" and "the AI gates its heading on a stun". Only the cut 12g grep caught the last one.
  - **Kept but unsure:**
    - "the Decider reads Info directly": its grep is cut, but the 14i memoryUse check may still catch it.
    - "Misty's learnRate is the baseline": section 21 still relies on Misty believing after 2 sightings.

**Check first**
1. 14i catches "the Decider reads Info directly". If it shows MISSED, remove that mutant.
2. Section 5 assumes every one of those settings exists in `G.LeaderAI.BASE` (null and undefined count as the same).
3. The section 20 learnRate pattern: the fight `learnRateOf` opens must not add a sighting.
4. Sections 17d and 12.

## Batch B

## #213 harness rewrites: hit-parity, gym-leader, evolve, boss-owner, leader-stats

I couldn't run anything. Code execution was refused all session and node isn't available to me, so none of these harnesses or mutate runs have been tried. `file_edit` wasn't available either, so I rewrote each file whole from my full read, with LF line endings (the original file sizes suggest the files were already LF). After writing I checked by search:
- No em-dashes and no leftover references (`SLOT1`, `outs`, `strip(`, `LS_HUD`, `FRIEND_GAME`, `silcoons`, `share`, `SS`).
- Each harness prints only its FAIL lines, the load-failure lines and the final summary line.
- I checked the brackets of each edited region by eye.

- `docs/proposals/hit-parity-harness.js`:
  - **Cut:** section 8's source-text greps (applyHit, hurtPlayer, combat.js, hazards.js, status.js, enemy.js) and the prototype checks (takeHit/takeDot exist, Elite and the human inherit them). The `strip`/`body` helpers went with them.
  - **Kept:** the three applyDamage stab checks, as section 8 "the stab argument of G.Stats.applyDamage".
  - **Pass lines:** removed all 9.
  - **Header:** updated for section 8.
  - **Mutants removed:** `DoT skips takeDot`. It falls back to statusDot, which deals the same damage, so only the grep could see it. Its `SS` const, the status.js ENV entry and the status.js mention in a comment went too. The other wiring mutants (takeHit skipped, attacker routing, takeDot dropped on you or on a wild, hazard category, contact) are still caught by the damage checks in sections 3 to 7.

- `docs/proposals/gym-leader-harness.js`:
  - **Cut:**
    - The "heal and stabFor are inherited" check and its partner, "the old body still gets them from the brain" (both own-property layout checks).
    - Misty switched on with hpMult 25.
    - "Brock and Misty are switched on, nothing else".
    - Brock hpMult 16/12.
    - Brock's restriction set JSON.
    - Brock loop 1 set by hand.
  - **Reshaped:**
    - Sleep 20 random tries became two exact rolls. Math.random is set to 0, then to 1, around `St.apply`, and each length is checked against `G.Status.CONTROL.sleep.dur[0 or 1] x statusCut`.
    - "The tell fires a move" is now `casts[tell.id] >= 1`, so it names the move the tell announced.
  - **Kept:** the validator checks in section 10.
  - **Pass lines:** none existed.
  - **Mutants removed:** `the caster installs heal on the leader`, `Misty loses her hpMult`. I kept `Misty is not switched on`: without `playerEntity`, the "switch needs an hpMult" validator check on her clone should still fail, but please confirm.
  - **Left undone:** section 12b still names Brock's Defense Curl, Tackle and Rock Throw. You didn't ask me to touch it.

- `docs/proposals/evolve-harness.js`:
  - **Cut:** the F12 grep of game.js endRun for `G.EvoFlags.settle`. Also the Wurmple 40 to 60% share check; the Wurmple section now checks stability only (two reads match, and a save round trip keeps the branch). The dead `'js/game.js': 'FRIEND_GAME'` entry is gone from MUTATED.
  - **Sweep floors:** 250, 40, 8, 20 and 20 all became "at least 1", with actual vs wanted in the message.
  - **Pass lines:** removed all 14.
  - **Mutants:** this file has no mutate file of its own. One problem I could not fix, because `friendship-mutate.js` is not one of my files: its mutant `only a fall keeps the flags` (game.js EvoFlags.settle gated on keepsEvs) was caught only by the grep I cut. friendship-harness only greps for settleRun, so this mutant will now be reported MISSED. It needs removing from `friendship-mutate.js` (or a behaviour test).

- `docs/proposals/boss-owner-harness.js`:
  - **Ruling 15:** the harness now uses a made-up pilot set (Tackle, Rock Throw, Harden) and a made-up card pool `{ damage: 6, count: 2, velocity: 3, area: 2 }` instead of Brock's real cards and set. Brock's real entry now only feeds `G.Gyms.validate`.
  - **Cut:**
    - Brock loop 1 cards, the pilot set ids and the loop 1 set ids.
    - "The new path is the only path (no flag)".
    - "The overlay record marks one pick".
    - Section 12, the source guards for kind, BY_ID, addStack, BOSS_FORMS and weight (left as a numbered gap).
  - **Reshaped:**
    - The movesFor check uses made-up sets.
    - The cap check uses made-up stacks (`cards = {1:{count:2}, 2:{count:2}}`) instead of relying on Brock's loop 1 count.
  - **Pass lines:** removed all 17, each replaced by its closing `}`. The now-unused `outs` collector in section 14 is gone too.
  - **Header:** notes the made-up data.
  - **Mutants removed:** `Brock loop 1 cards changed`.
  - **Left undone:** the move-data numbers in the forms and reach checks (Quick Attack 420, Razor Leaf 210 and so on). You didn't ask me to touch them.

- `docs/proposals/leader-stats-harness.js`:
  - **Cut:** the dead `LS_HUD` entry; Misty's exact restrictions JSON; the whole section h card-budget warning section (ruling 3, left as a commented gap).
  - **Reshaped:** the Misty freeze, gap and i-frame checks now run on made-up restrictions. Freeze is checked as your freeze length x statusCut, the gap as ccWindow and the i-frames as hitIframes, each with actual vs expected.
  - **Sweep floor:** the held-item sweep floor went from 30 to at least 1.
  - **Header:** updated to sections b to g.
  - **Pass lines:** none existed.
  - **Mutants removed:** `the budget never warns`, `makeDef never warns`.
  - **Left undone:**
    - The hand-written banned-item list in section d stays. Deriving it from `G.Gyms.LEADER_ITEM_BAN` would stop `the item reject list is empty` and `Rocky Helmet is allowed` from being caught. If ruling 7 was meant for this harness, that needs your call.
    - The rule values in the no-restriction checks (2 s freeze, 2.5 s gap, 0.45 s i-frames) stay; you didn't ask me to touch them.

### Check first
1. **boss-owner-harness.js:** the biggest file rewritten by hand, plus the new made-up pool, PILOT and section 1 cap check. Then run boss-owner-mutate.js.
2. **gym-leader-harness.js:** the sleep reshape. It assumes the leader's statusCut path is used and that `G.U.rand` reads Math.random. It also now draws 18 fewer numbers from the seeded random, which could shift later random-dependent checks. Then run gym-leader-mutate.js to confirm `Misty is not switched on` is still caught.
3. **leader-stats-harness.js:** the made-up restrictions block, which ticks by `m.stMajor.t + 0.01` instead of 1.01.
4. **friendship-mutate.js:** expect `only a fall keeps the flags` to be reported MISSED until that file is fixed.
5. **evolve-harness.js** and **hit-parity-harness.js:** a plain run of each.

## Batch C

I applied the #213 rewrites to all 7 harnesses and their 5 mutate files, but none of it has been run, so every file needs a node run first. I couldn't use small edits: file_edit wasn't available and code execution was at capacity. So I rewrote each file in full with file_write, carefully copying the parts that stay. That leaves some risk of a copying slip, and line endings may now be LF instead of CRLF.

No game code, tools/ or other files were touched. A clean run now prints only the final summary line in every harness. Failures still print, the exit codes are unchanged, there are no em-dashes, and removed sections keep their numbering gap.

- `player-move-trace-harness.js`: I kept the file. The scenario hand-fact checks and the live leader-frame checks are still enough to be worth running.
  - **Cuts:** the golden recorded-trace replay and its record mode (PM_RECORD, TRACE), and the two game.js greps (frame order, handleKeys). The header no longer mentions the recording.
  - **Mutants removed:** "a push no longer refuses the heading", "a stun no longer refuses the heading", "confusion no longer drifts", "daze no longer jitters", "a standing dodge goes nowhere", "a freeze no longer cancels the dodge", "the flinch recoil is ignored", "the ice glide is lost", "walls stop a flying body", "the body never grows back", and "your frame loses its shake step" (with PM_GAME). Only the replay caught them, so those rules now have no check.
  - **Left:** `player-move-trace.json` is now unused but I didn't delete it, since it isn't on my list. The odd `longFrame` entry inside LIQ is kept as it was.
- `pokebox-copies-harness.js`:
  - **Cuts:** all section print lines, the 190-byte and about-108-byte save size checks (ruling 7), and the `G.Copies.fill` stays-gone check (ruling 5).
  - **Mutants removed:** none. "fill is back in normalizeTeam" is still caught by section 7.
  - **Left:** the 200000-roll rate checks use a seeded rng passed in, not Math.random, so I kept them (rule D). Box and sell prices are still written as numbers, but I didn't touch those checks.
- `run-stats-harness.js`:
  - **Cuts:** the two `ok(true)` lines (the calls stay, so a throw still fails the run), all of section 8 (greps of the onDealt call text, spawner, game.js, gym.js, interact.js, dev.html and NEED), and the endRun, regionRecord, 'all' key and fightStartedAt greps in section 9. The env vars for those files are gone too.
  - **Mutants removed:** "a damage hit drops its target and type", "a damage hit drops its move", "flat damage drops its move", "a hit on a leader drops its move", "an elite shiny is not counted", "the run never makes its record", "ground pickups are not counted", "a badge stamps no split", "endRun keeps a co-op run", "endRun keeps a flagged run", "regionRecord keeps a worse run", "All regions shares gen 1's record", "the fight start is not exposed", "a spring skips restoreHp", "the script tag is missing", and "the NEED array misses RunStats".
- `friendship-harness.js`:
  - **Cuts:** the F1 to F11 print lines and the unused case counter. I also cut F4, a grep of endRun in game.js, under the blanket grep rule even though the review note didn't list it.
  - **Mutants removed:** "only a fall settles friendship". FRIEND_GAME stays in the mutate file because evolve-harness reads it.
  - **Left:** the RULE table and item shares and prices are still hand numbers, but I didn't touch those checks.
- `team-cards-harness.js`:
  - **Cuts:** all section prints, the move-sim and move-render greps, the restart render grep, the benchUpdate regen grep, the New Move family block, the no-legacy-path check, the sheet.js and pause-pokemon.js greps, and section 9 (the debug set). The move-render env var is gone and the final line lost its leading newline.
  - **Section 8 reshape:** I dropped the label, total, stepText and hint string pins. It now checks the row count, the stack count, that a card past its cap shows the same total as at its cap (read from `card('count').cap`), and the family order.
  - **Eligible check (old line 186):** it is now a floor, so every listed move must still take the card and a newly added move can't turn it red. The KANTO1 and BATCHED reads are left as they were (ruling 12).
  - **Mutants removed:** "the HUD ring reads the frozen cd", "the render plays a restart", "regen heals the active member too", and "a rate card shows its step, not its cut".
- `rescue-harness.js`:
  - **Cuts:** sections 1 to 6f print lines, including the 6b flee miss counts, and the co-op part of 5d. There is no mutate file.
  - **Left:** section 2 (4000 runs) and section 4 (200000 picks) use an rng passed in, not Math.random, so I kept them (rule D).
- `player-entity-harness.js`:
  - **Cuts:** the section 1 layout checks (old lines 117 to 137 and 141), including the co-op follow, `G.Player === HP` and isPlayer lines, and all of section 8 (greps, NEED, isPlayer counts). Only the player.js and sim-pass env vars remain.
  - **Reshape:** for DODGE, SWAP_LOCK, BOND_MAX and REVIVE_TIME, I went with the retune test over the review note's "keep the values". The checks now say each is set and the human class has the same value, instead of pinning 150, 0.5, 0.4, 4 and 3. The xpFor values (7 and 91) are kept as hand-worked formula outputs.
  - **Mutants removed:** "the update moves the body itself again", "gainXp is in the base", "the aim method is named foes again", "G.Player names the base", "isPlayer is no longer set", "Shake off reads the keyboard", "the swap direction reads the keyboard", "the direct swap key reads the keyboard", "an attack key reads the keyboard in play", "a slot key calls setActive twice", "the cycle keys are dropped", "the menus lose their attack keys", "NEED does not list PlayerEntity", and "a status rule stops treating you as a Player entity".
  - **Coverage lost:** takeSlotInput and shakeStep now have no check.

**Check first**
1. **`team-cards-harness.js`:** it is the largest hand copy, contains literal ° characters, and has the new section 8 cap check (it needs `card('count').cap` to exist). In its mutate run, "an inactive slot reads the frozen def" is a kept mutant I'm unsure is still caught.
2. **`player-move-trace-harness.js` and its mutate file:** I kept "a stun accepts a dodge" and "the facing ignores the dodge", but I'm not sure the remaining checks catch them.
3. **`pokebox-copies-harness.js`:** it has many backslash escapes in the section 20 nickname cases; a ripgrep read-back looked right.
4. **`player-entity-harness.js`:** the new statics checks.
5. **`friendship-harness.js`:** the F4 cut, which went beyond the review note.

## Batch D

## #213 harness rewrites, batch: move-travel, leader-slots, move-selfcast, move-emit, keep-sell, team, run-info, move-motion, gym

All 9 harnesses and their 4 mutate files are edited, but none of them has been run: I can't run node here, so you need to run every harness and mutate file. I checked the edits myself afterwards. Every edited file's brackets and quotes still balance, nothing I removed still has a caller, there are no em-dashes, and each harness has only three console.log calls left (the load failure, the FAIL line and the final summary). The game code (js/, dev.html, css/, tools/) was not touched.

One tooling note: the `file_edit` tool would not load in this session. I made the edits with a short script instead: it replaces exact text only when that text appears exactly once, saves the file, and reads it back to confirm the save matches.

- `move-travel-harness.js`: removed the 12 section pass lines, including the Aurasphere reach print inside the loop. The 10,000-roll `rate()` loop is replaced by steered rolls. Each rider (Flamethrower burn, Rock Slide flinch, Psychic Sp. Def -1, Bubble Beam Speed -1, Confusion) now reads its chance from the move's own `payload[].chance / 100`. A roll just under that chance must land the rider and a roll at it must not; the failure message shows the actual result next to the expected one. The Rock Slide 150 s seeded uniform-pick count is replaced too: for k = 1 to 3, a roll just under k/4 must pick candidate k-1 and a roll at k/4 must pick k. The separate seeded "deterministic" check went with it, since section 10 covers determinism. Mutants removed: none ("flinch never rolled" and "the location pick is not uniform" are still caught by the steered checks).
- `leader-slots-harness.js`: cut the `sense reads no gym rule` source grep and fixed the section 10 header. Mutant removed: `sense reads the gym`. The cut grep was its intended catch; it would probably still be caught by a crash on `self.gym.level`, but by accident. Output was already a single line.
- `move-selfcast-harness.js`: removed the 13 section pass lines and the leading newline on the final line. Section 3 (10,000 seeded casts) is now steered. For each hop k, Thunderbolt's own paralysis chance times 0.5^k: a roll just under it must paralyse exactly hops 0 to k, and a roll at it exactly hops 0 to k-1. For crits, a roll just under the owner's made-up 0.5 crit chance must crit on all 5 hops, and a roll at it on none. Mutants removed: none.
- `move-emit-harness.js`: removed the 12 section pass lines. There were no random loops. Mutants removed: none.
- `keep-sell-harness.js`: removed the 13 section pass lines. Not done: the final line still says "all passed" with no count. Adding one would mean rewriting every `if (...) bad()` check into a counted form, so I left it. There is no mutate file.
- `team-harness.js`: cut section 10 entirely (all the game.js greps, the "team.js has no sound" check, the dev.html order and the NEED array), keeping the number 10 as a gap. Removed `TM_GAME`, `TM_DEV` and `TM_MAIN` from the harness and the mutate file, and fixed both headers. Mutants removed: all 12 game.js, dev.html and main.js wiring mutants ("game.js links the stores by hand again", "carryRun copies the links again", "carryRun drops the coins", "swapTo skips the Team check", "a faint swap locks", "Re-Do resumes on slot 1", "the lock ticks after the swap keys", "field does not move pl", "the HUD lock length is 0", "the HUD lock reads 0", "dev.html does not load team.js", "NEED does not list Team"), plus "the module makes a sound". Not done:
  - Section 1 and the swap checks still pin `SWAP_LOCK === 5`, `SWAP_IFRAME === 0.5` and `t.lock === 5`. This is the decision doc's own example of a number that should be read from the game, but it wasn't in my notes so I left it.
  - The mutants "the lock is 0 s", "the lock is 4 s" and "the i-frames are 1 s" depend on those pinned numbers. They will start being missed when those checks are rewritten.
- `run-info-harness.js`: cut section 8 entirely (the pause-menu mount greps, the dev.html order, the NEED array, the G.Debug runinfo/regionbest/recordcheck checks, the getter greps and the ScrollBox drag), keeping the number 8 as a gap. Also cut the two RunStatsBox greps. "Still twelve rows" is reshaped to "the zero record shows the same rows as a full record". Removed `RI_MENU`, `RI_DEBUG`, `RI_GAME`, `RI_GYM`, `RI_OVERLAY`, `RI_DEV` and `RI_MAIN`. Mutants removed: "the panel does not read on open", "the panel is not mounted", "a dry recordcheck writes", "runinfo does not flag the run", "shiniesCaught reads the save", "debugBadges forgets the splits", "the scroll thumb cannot be dragged", "the script tag is missing", the 3 "NEED array misses ..." mutants, and "the box is not drawn". The final line is unchanged and keeps its count.
- `move-motion-harness.js`: removed the 8 section pass lines. Section 7 (10,000 Aerial Ace rolls) is steered: Aerial Ace's own confusion chance must confuse on a roll just under it and not on a roll at it. Mutants removed: none.
- `gym-harness.js`: cut the debugLoop clamp checks (99, 0, NaN) and the "reset() should clear the loop" check (ruling 13). `G.Gym.reset()` stays as setup only, so the state before g3 is the same as before. debugLoop and debugEsc are still used as setup, and the section 9 summary text is updated. A clean run already printed one line. There is no mutate file.

### Check first
1. **move-selfcast-harness.js section 3.** It assumes enemy k of the 6-enemy line is hit on hop k (section 1 checks this), and that a constant roll changes nothing else in the chain, such as which target comes next.
2. **move-travel-harness.js, the steered riders and the new Rock Slide pick.** They assume `applyHit` only takes rolls for riders and crits, and that the pick is `Math.floor(rng() * 4)` over the 4 enemies in id order.
3. **move-motion-harness.js section 7.** Same assumption as the travel riders.
4. **team-mutate.js and run-info-mutate.js.** Run both to confirm that no mutant is now missed or STALE after the cuts.
5. **leader-slots-mutate.js.** Removing "sense reads the gym" should be harmless, but run it to confirm.

## Batch E

## #213 test rewrites: report

All 11 harnesses and their mutate files are edited. I did not touch any game code, tools/ or other files. I could not run node. Instead, every edited file passed a bracket, quote and regex balance check. I also confirmed that no removed helper or variable is still used, and that there are no em-dashes. A clean run of every harness now prints only its final summary line. Failures still print actual vs expected, and the exit code behaves as before.

- `leader-cast-gate-harness.js`: cut the source-text block at the end (the "SimPass and due step found" check, the "due step measures no reach" grep, and the `typeof gateOpen` check). It had no pass lines. No mutants removed: the 10 frame scenarios still catch them all. Left alone: the scenario distances (60, 65, 67, 80, 400, 430) are worked out from Tackle and Rock Throw's reach. I was not asked to touch them.
- `shop-screens-harness.js`: cut all of section 10 (wiring, NEED, SCREENS, the game.js and shop-ui.js greps), the "price reads no run time or level" grep (line 84) and the two "no longer read bans" greps. Removed the `code` and `body` helpers and narrowed SRC to SS_SHOPS and SS_PLAYER. Reshaped section 12: the three loops of 400 tries now steer the harness's own `G.U.pickN` stub (front puts the TM first, back puts it last) and check each outcome exactly. Mutants removed: the shop opens over another screen; the shop no longer holds back the bond screen; the shop screen gets no keys; the script tag is missing; the NEED array misses ShopUI; SCREENS misses scr-shop; a pick buys without asking; keys work under the dialog; Cancel on a forget drops the list; rerolls work under the dialog; bans still filter Starting Moves. Left alone: the section 1 price ladder (300 / 450 bases and discounts) is tuning, but it was not in the notes. The 20-reroll "always" loop checks a rule over the stub's seeded picks, not a rate.
- `leader-items-harness.js`: cut "the 3+ rule is 3", every teamItemWarn and dev warning check (lines 164 and 168 to 170) and "Q6: Misty authors none". The validator stays (ruling 2). Mutant removed: the 3+ warning is dropped. Left alone: line 242 still names Snowball Badge on the ban list.
- `leader-team-harness.js`: the hpMult checks now read `G.Gyms.hpMultFor(misty, loop)` instead of 25 and 19. The cards check now compares each stack on the shared store against `G.Gyms.cardsFor(misty, 2)`, plus a fixture check that Misty has cards at loop 2. Section 5 now tests `hpMultFor` on a made-up gym `{1: 7, 3: 5}`, expecting 7,7,5,5, and expects 1 for a gym with none. "Misty validates" stays. Header updated. Mutant removed: Misty has no loop 2 hpMult. **Added** a mutant: "hpMultFor skips the loop entry". Left alone: the Staryu/Seel lineup check (line 155), the loop team sizes, the 0.5 s i-frames and the gym,candyCommonXs drop string. Ruling 4 could cover the lineup check, but it was not in my notes.
- `move-persist-harness.js`: "the sweep case is real" is now a comment. Removed the 10 section pass lines. The I2 deep-freeze checks stay (ruling 5). No mutants removed.
- `move-riders-harness.js`: the String Shot -2 check was already on its own line and running, so no fix was needed. Cut the 3b retired-field checks (ruling 5) but kept its tracker checks. Reshaped section 1: the 10000-roll rate loops are now rolls steered just under and just over the chance. The Bite flinch and Ember burn chances are read from the moves' own data. Removed `within4sd`, 12 pass lines and the blank line before the summary. No mutants removed.
- `move-plain-harness.js`: "all exist" no longer checks `ALL.length === 20`. Cut the "casts without throwing" check: a throw now stops the harness. Reshaped section 5: each rider chance is read from `D[id].payload`, rolled just under and just over it, with a fixture check of one chance rider each. The guaranteed rider is one hit at a 0.999 roll. Removed `within4sd` and the leading blank line. Left alone: the Bug Bite stub (the open question has no ruling). The 1000-case damage property test is not a rate check. There is no mutate file.
- `stat-stage-harness.js`: reshaped section 5 (the 4000-try hold rate). It now checks that none of the 6 rolls landing ends the drop, and that any single landing roll keeps it up at 6.15 s. Removed `within4sd`, the unused `seeded`, 9 pass lines and the leading blank line. No mutants removed.
- `candy-harness.js`: removed 7 pass lines. Section 6 (the validator) stays. No mutants removed.
- `upgrades-harness.js`: cut "the catalog holds N upgrades" and removed 7 pass lines. There is no mutate file.
- `shops-harness.js`: cut section 7 (wiring), the run-clock grep (line 76), the co-op check and the "opens soon" notice check. Removed the `code` and `body` helpers; SRC is now SH_SHOPS only. Reshaped section 3: instead of 200 seeded placements, `Math.random` is held at 0, 0.5 and 1-1e-9 and each placement is checked exactly. The "+140 to +320" band became "beyond the view radius" because `NEAR` and `FAR` are not exposed. The "wholly outside the view" and "more than 90 degrees" checks stay. Mutants removed: shops spawn in co-op; the gym return hook is gone; the run start does not reset the shops; the frame never updates the shops; the script tag is missing; the contact data tag is missing; the NEED array misses Shops. Left alone: the schedule numbers (120, 90 and 60 s) are rule values, but not in my notes.

### Check first
1. `shops-harness.js` section 3: constant `Math.random` values, especially the 0 roll at exactly view radius + 140.
2. `move-plain-harness.js` section 5: it assumes each listed move has exactly one rider with a `chance` at the top level of its payload.
3. `leader-team-harness.js`: the store comparison with `cardsFor`, plus the new hpMultFor mutant.
4. `shop-screens-harness.js` section 12: the steered pickN, and that its reroll still lands the TM.
5. `move-riders-harness.js` section 1 and `stat-stage-harness.js` section 5: the steered roll reshapes.

## Batch F

All 12 harnesses and their 7 mutate files are edited, but none of it has been run, since I can't run node here. As a stand-in check, every edited file has balanced brackets, quotes, regexes and template strings, and none contains an em-dash. Every removed helper or env var was checked for leftover callers and every variable still used is still defined. Each clean run should now print only the final summary line; failures still print, and the exit codes are unchanged.

## Per file
- `type-chart-harness.js`: cut all of section 6 (5 source greps plus the debug.js dummy check), leaving a numbered gap. Removed TY_BOSSAI/TY_DEBUG, the unused `typesOfDummy` helper, the stale "test dummies are typeless" header text, and the pass lines for sections 1 to 5. **Mutate:** removed "a leader folds STAB before the +2 again", "a leader declares no STAB" and "debug dummies keep their species types", plus the BA/DB/ENV entries. **Left:** section 2 still pins `S.STAB === 1.5 && S.ENEMY_POWER === 27`; it wasn't in the notes, so I left it.
- `pokebox-evs-harness.js`: cut all of section 9 (19 wiring regexes, including the retired allocation screen and the dev.html/NEED checks), along with TXT, readText and the PE_GAME/ENEMY/RUNUI/EVSCREEN env vars; header updated. **Ruling 9:** "a quit gives no EVs; a fall and a crash save keep them" was cut, not turned into a behaviour test, because it needs js/game.js and this harness doesn't load it. The co-op part is cut too. **Mutate:** removed 23 mutants on game, enemy, run-ui and ev-screen: fractions carry to the next run, a kill is not banked, evKill ignores the kill, co-op allocates, a quit gives EVs, a crash loses the EVs, buildFighter drops the copy, an empty run opens the screen, Learn from the Loss opens nothing, leftover EVs do not ask, Learn does not save, Go Home saves, Go Home does not ask, the three [+] cap mutants, Shift-click gives 1, Learn goes home at once, Learn shows no toast, Learn saves after the wait, the toast lasts 0 s, + works during the toast, and the buttons work during the toast. Their SRC keys are gone too.
- `elite-class-harness.js`: cut lines 61, 66, 67 and 69 (G.Enemy alias, the prototype method list, the spawner grep, the elite-branch grep). Roar now checks the exact push: `kx` equals the payload distance and `ky` is 0. **Mutate:** removed "the spawner builds a plain wild entity" and "an elite branch comes back in the wild class", plus the SP const. "Elite copies a wild method instead of inheriting" stays, because section 2's bandOf check still catches it.
- `gyms-only-harness.js`: cut sections 1 and 2 (gaps kept) and line 86 (list counts). Removed pass lines, the unused `path` and stale header text. The line 133 regex is replaced by a test of `G.Events.pool()` on a made-up two-entry DEX: the same species once plain and once `leg: true`. G.StageOne and G.Evolvable are stubbed to let both through, then restored; it expects exactly the plain entry. **Mutate:** removed "G.Judgment left registered".
- `ui-readers-harness.js`: the 186-defs count is now "at least 1 def, each keyed by its own id". Cut line 56 (the 63-move count), line 60 (BADGE_CHANGES), the legacy-cat parity at line 38 and the legacy parity sets at lines 95 to 106. Line 97 (teamBuff) and FREE stay; the Life Orb check now also requires FREE to be non-empty. Also cut section 6 (the New Move card stays gone, ruling 5) and section 8 (kind-guard). Removed the frozen legacy table load, `L`, `set`, `legacyWhere`, `path` and the pass lines; header updated. **Mutate:** removed "New Move cards are offered again"; header updated.
- `drops-harness.js`: cut the lines 125 to 126 source grep and both retired heal-pickup checks (ruling 5). Removed all 7 pass lines, which also removes the stale line-105 text. **Left:** the rate loops use the harness's own seeded `rnd` passed to `roll`, not Math.random, so rule D does not apply. The "no ticket" checks also stay (not in the notes).
- `team-menu-harness.js`: removed the 7 pass lines only. Mutate unchanged.
- `pokebox-stats-harness.js`: cut both game.js buildFighter greps (lines 151 to 152), GAME_TEXT, readText and PS_GAME. **Mutate:** removed "buildFighter ignores the uid" and "the roster loop drops the uid".
- `items-f1-harness.js`: cut the 70/45 and 25 counts. The 200 to 2000 roll loops now set Math.random low, then high, and check exact picks against the game's own tier lists in LIST order, including that the excluded or owned item at each end is skipped. A fixture check needs at least 2 items per tier. The "all owned gives null" check is kept. Pass lines and the "11-item" header text are removed. 18 Stones and 18 type items are kept.
- `move-intent-harness.js`: the 185 count is now "at least one routed move". Cut the MOVE-INTENT source check and INTENT/INTENT_SRC. Removed the ran/pending/blocked line and the arrays that fed it (skipped scenarios just `continue`). "Every routed move has a scenario" is kept; header updated.
- `items-f3d2-harness.js`: removed the 6 pass lines only.
- `status-sliceC-harness.js`:
  - The G.U.rand stub now reads Math.random. That is the same seeded generator, so no other section's behaviour changes.
  - Section 5: the 200 sleeps are now one low roll and one high roll, checked against `CT.sleep.dur`.
  - Section 6: the empty block now asserts that freeze right after the cut freeze returns 'window', and sleep returns 'ok'.
  - Section 10: a stunned enemy is given a knockback kick and must slide exactly along the `G.Enemy.KNOCK_DECAY` integral (worked out frame by frame), with y unchanged.
  - Section 14 (ruling 14): sleep is pinned at its longest and the run lasts 4 worst cycles of freeze + GRACE + longest sleep + GRACE. The bound is T x (freeze + longest sleep) / cycle plus one frame, and at least one CC must land. A Python mirror of the status logic gives 31.6 s stunned against a 32.05 s limit.
  - Removed pass lines and the blank line.
  - **Left:** section 4's 40000-roll fizzle rate check (outside the 12 to 4000 range and not in the notes).

## Check first
1. `status-sliceC-harness.js`: sections 14, 10 and 6 are new logic.
2. `gyms-only-harness.js`: the pool test on a made-up DEX.
3. `items-f1-harness.js`: the low/high rolls.
4. `elite-class-harness.js`: the exact Roar push.
5. `ui-readers-harness.js`: the largest set of cuts.
6. `type-chart-mutate.js`, `pokebox-evs-mutate.js`, `elite-class-mutate.js`, `gyms-only-mutate.js`, `ui-readers-mutate.js` and `pokebox-stats-mutate.js`: run these to confirm no MISSED or STALE.

**Possibly against ruling 5, left for you to decide:** gyms-only section 3 "removed achievements, categories or mission back" checks are retired-thing checks I kept because they weren't in the notes. "rift1 back in achievements" depends on them.

## Batch G

I've applied the rewrites to all 16 harnesses and the two mutate files that exist (silver and boss-split). None of it has been run, since I can't run node here. Each edit was read back against the expected text, and the bracket counts match the originals apart from the regex literals I removed. No game code, tools/ or other files were touched.

### Per file
- `ground-items-harness.js`: cut the "7 bag berries" count. In its place is a check that at least one bag berry exists (fixture check, ruling 6). Removed the 9 pass lines. That also fixes the two sections numbered "7": the chips section printed "7" though its comment says 8. No mutate file.
- `item-batch1-harness.js`: **Starf** now takes `Math.random` = 0, then 0.999999. It must raise `atk`, then `spe`, and the line must name that stat with the real timer's seconds instead of "10 s". **Rock and chest hp** no longer come from a regex on world.js. The harness loads the real `js/world/world.js` with a stubbed hash, so a real rock (or chest) is placed on tile (8, 0), and reads that prop's `maxHp`. The stubs are restored afterwards. Removed the 10 pass lines. No mutate file.
- `evo-items-harness.js`: removed the 4 info and pass lines. No mutate file.
- `status-sliceE1-harness.js`:
  - **Section 4:** cut the 63 and 47/16 counts and the roster print, and kept the both-ways set match. Added an "at least one carrier" check.
  - **Section 6:** the 9000-roll drowsy/sleep loop now sets `Math.random` just under and just over the drowsy share. The share comes from `G.Enemies.CARRIER.weights.sleep`.
  - **Section 7:** the two 4000-roll sleep-chance loops now set `Math.random` just under and just over `St.sleepChance` (plain and drowsy). It also checks that drowsy raises the chance.
  - **Section 9 (keybinds):** no key names any more. Every preset binds every action with no conflicts. Rebinding `shake_off` to another action's key moves it, leaves no conflict, and takes it from the other action (this is the rebind bug fix). A reset equals `G.Input.defaultsFor` for every action. Cut the Space check and the 'Num+' label check.
  - **Other:** updated the header and removed the 6 pass lines. No mutate file.
- `silver-harness.js`: cut sections 5 to 9 (all greps), the levelForTime grep part of section 2, and the SV_GAME/ENEMY/HUD/DEV/MAIN plumbing. The now unused `body` and `code` helpers are gone too. Sections 1 to 4b are kept, and `kill.length === 0` stays as its own check. Updated the header.
  - **Mutants removed:** the 7 wiring mutants ("the run start does not reset Silver", "Silver leaks into the end-of-run PokeCoins", "a kill pays nothing", "a thief that escapes pays", "the counter shows in co-op", "the script tag is missing", "the NEED array misses Silver"). Also removed "the pay follows the run time again": `levelForTime(0)` is 1, so the pay stays 1 and only the grep caught it. And "Silver is written to the save": `G.DB` is undefined in the harness, so only the grep caught it.
- `speed-band-harness.js`: cut section 6 (the enemies.js grep). No mutate file.
- `status-sliceD2-harness.js`: cut the remote-flinch (co-op) check and the "movement does not read the recoil" grep. Fixed "remote" in the header and removed the 4 pass lines. Dropped the leading blank line from the summary print. No mutate file.
- `elites-harness.js`:
  - **Section 3:** a made-up species (dex 0, baseHp 50) at 2:00 and 30:00. With a kill time of 0, the HP must be exactly `round(wild HP x K.minHpMul)`, with mul equal to `K.minHpMul`. Above that floor, doubling the kill time must double the HP. The real elite's minimum-multiplier check stays.
  - **Section 6:** cut the six-behaviour "no error thrown" loop; the leaving-unit check stays. An update that throws now reports a FAIL.
  - **Other:** removed the section 2 species samples and all pass lines. No mutate file.
- `mosaic-harness.js`: removed the 6 pass lines. No mutate file.
- `boss-split-harness.js`: cut section 1 (gap kept), the section 2 prototype and enemy.js greps (the `OLD` list is gone), the gym-arena.js grep, and the "wild enemy updates with no brain" check. The section 2 behaviour checks that update and applyFlinch hand off to the brain are kept. Updated the header and removed the pass lines.
  - **Mutant removed:** "a gym method copied back onto the body". I kept "the arena spawns a plain enemy", because the `instanceof GymBrain` check still catches it.
- `status-sliceA-harness.js`: cut section 9 (the logger). Fixed the stale header, which named chance-roll and Fire Spin sections that aren't there. Removed the pass lines and the leading blank line from the summary. No mutate file.
- `items-f3d3-harness.js`: removed the 4 pass lines. The hand-written prices are untouched (verdict keep). No mutate file.
- `status-sliceE2b-harness.js`: fixed the stale header, which still described the removed E2b self-cast and E2d sections. Removed the 3 pass lines. No mutate file.
- `learnset-harness.js`: cut "the pool is cached" and "the Kanto hold is gone". Per ruling 12, the reads of tools/move_import.js and dev.html stay. No mutate file.
- `gym-reward-harness.js`: cut "no progress event now", the plain-data payload check (co-op) and the "win chain" info print. Coins: `< 10` is now an exact count, the coin `n` from `G.Drops.TABLES.gym`. No mutate file.
- `status-sliceD1-harness.js`: cut the `APPLY_GAP`/`ROLL_GAP` absence checks and both enemy.js greps. The rewritten constants line keeps `S.MAX` at 6 (the mainline stage limit) but now only checks that `S.DUR` is positive, since 6 s was a pinned rule value. Removed the print-only `rows` table and the pass lines, and fixed the summary blank line. No mutate file.

### Left undone, with the reason
- **status-sliceE1, sections 5 and 8:** the notes said "reshape to the ruled numbers". I kept reading `C.cap` and `C.nova.stack`, because the retune ruling (C) says to read the game's own constant.
- **learnset:** I kept "a retired move has no learner" and "a retired move is no TM". `M.RETIRED` is a filter on current data, not code that was removed. Cut them if you read ruling 5 as covering them.
- **Not touched (outside the notes, so I didn't hunt):** these still pin tuning or are random loops:
  - silver: `KILL_PAY === 1` and "25 kills pay 25"
  - status-sliceD2 section 4: 400 random hold times against 0.2 to 0.3 s
  - status-sliceE1 section 3: 400 ticks of daze jitter
  - elites sections 1, 4 and 5: timings and the trim count of 32

### Check first
1. **item-batch1:** the world.js load with the stubbed hash (section 6). It depends on tile (8, 0) being open floor and on the chest roll using seed 1 + 606.
2. **status-sliceE1:** sections 6, 7 and 9.
3. **elites:** section 3.
4. **gym-reward:** the exact coin count. It assumes one drop call per coin, as the old `>= 10` check implied.
5. **silver-mutate and boss-split-mutate:** confirm there are no MISSED results.
