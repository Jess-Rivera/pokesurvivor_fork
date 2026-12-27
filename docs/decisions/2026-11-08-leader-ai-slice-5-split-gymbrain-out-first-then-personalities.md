---
title: "Leader AI slice 5 split: GymBrain out first, then personalities (Jess)"
date: 2026-11-08
issues: []
area: gyms
canonical: "docs/specs/gyms/leader-ai.md"
---
## 2026-11-08, Leader AI slice 5 split: GymBrain out first, then personalities (Jess)
Opening #34. Slice 5 becomes two slices, structure first. 5a (#34): the AI player takes over from GymBrain on Player-entity leaders with no change in behavior. Movement (the stance alternation and range bands) and the slot choice move into the AI player; a leader casts through your own cast path, with the tell (wind-up, aim lock, recovery) kept as its one authored difference under the existing `tells` restriction. Gyms 3 to 8 keep GymBrain. Done when no Player-entity leader builds or reads GymBrain and the feel test finds no difference; the test is a fixed-seed parity run (same headings, slot presses, tell timings and casts as before) plus every existing harness keeping its numbers.
5b (its own issue): personalities. All the remaining style and memory settings go in: `range`, `buffBias`, `swapWill`, `aimError`, `randomness`, `risk`, `memoryUse`, `exploit`. Targets: Brock a wall (patient, mid range, buffs early, rarely swaps, a little slow to react); Misty tempo (kites with Water Pulse, pushes when ahead, swaps for matchups, reads you fast). Done when the two read as distinct in a feel test; the test is the validator accepting every setting and rejecting unknown ones, and each setting's effect showing in a fixed-seed decision log.
5a plan ruling: a leader's cast still starts only when you are inside the move's real reach (for a shot, how far it flies, capped at its range), GymBrain's hard filter, kept as part of the tell difference so 5a stays behavior-neutral. Reach is a filter, not a utility factor; making it one is for the slice that reworks how the AI manages its mons.
5a step 2 ruling (Jess): leaders run your sim scheduler (G.MoveSim.turn) after their slot press, your order, so a slot choice reads last frame's timers. Measured against the GymBrain trace over four 26 s fights: same moves, order and counts; at most 3 frames (50 ms) later on a cast, 4.6 px apart. Accepted; both parity traces were re-recorded on step 2 (the GymBrain one stays in the step 1 commit).
Canonical: docs/specs/gyms/leader-ai.md
