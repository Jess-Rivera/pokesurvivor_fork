# #141 Part D plan: the mechanics the round R rulings need

Rulings: decision 2026-11-27-141-round-r-rulings-for-the-evolution-moves and the six MOVE-INTENT entries (barb-barrage,
dragon-cheer, hyper-drill, mimic, rollout, taunt). This is game code, so it waits for Jess's OK. No code in this plan.
Each part opens test first: its MOVE-INTENT scenario rows (relations read from the entry) go into
move-intent-scenarios.json and fail before the build. Each part is then reviewed in the Move Review page and signed off.

```mermaid
flowchart LR
  D1[D1 Barb Barrage<br/>poison-only bonus] --> D2[D2 Hyper Drill<br/>breaks shields]
  D2 --> D4[D4 Dragon Cheer<br/>team crit raise]
  D4 --> D5[D5 Taunt<br/>new status]
  D5 --> D6[D6 Mimic<br/>copy a move]
  D6 --> Close[sign-off: batch joins<br/>the learnsets]
```

| Part | Ruling | Where | Reuses | New | Size |
|---|---|---|---|---|---|
| D1 | Double power on a poisoned foe | statusBonus in js/data/move-handler.js and its read in js/systems/move-effects.js (attackTerms) | Hex's statusBonus and G.Status.majorKind | one optional parameter: the statuses that count (absent means any status, so Hex is unchanged) | a few lines |
| D2 | Hits go through shields and ignore damage reduction | a new special handler in move-handler.js, read where move-effects deals a hit; the shield and damage-reduction step in the hit target's hurt | the special-handler table, the hit path that already counts shield damage (D34) | one handler name, one flag passed to hurt | small, touches player.js hurt |
| D4 | Pure team buff on the Gate system: +1 crit stage per success, +2 for Dragon allies; 10% a stage, cap stage 3 | a stat payload with stat crit, side self, scope team | the team tracker store already summed into crit chance (critOf reads G.Stages.teamSum for crit, where Lansat Berry adds 0.2) | crit allowed as a stat in the grammar; the Dragon-type extra stage | small |
| D5 | Hit foes rush you and lose ranged and status attacks for 2 s; a leader loses status moves; cd 6 s | a new taunt status in js/systems/status.js; enemy.js behavior and shot timers; the leader planner's move pick | the flinch hooks (a ranged unit's shot timer restart), the carrier statuses' timing | one status kind with a duration | medium, three files |
| D6 | Waits until a real move (a Player-entity host, so a gym leader today) hits you, then becomes it for 60 s; no copy while one holds; wild foes give nothing | record the last leader move that hit you where move-effects deals the hit; Mimic's cast swaps its slot to that move for a while | G.Moves type pools, loadSlots-style slot swap, the swap rule's cleanup | the record and the timed swap | medium, its own sub-slice |

## Not built
- D3 Rollout (dropped 2026-11-29): it stays the flight placeholder until the Quick Attack and Aerial Ace move skill family leaves holding; the ramping rule waits with it.
- A Protect move for anyone (D2 covers shields and damage reduction only).
- Crit stages for Focus Energy itself (D4 makes the store; focus-energy's own import is a later batch).

## Risks
- D2 changes the shared hit path: every other move must keep its shield behavior (the existing substitute and shield
  scenarios guard it).
- D5 touches wild enemy behavior; flinch and the other statuses keep their scenarios.
- D6 swaps a slot's move mid-run: the swap rule (moves in flight end, timers reset) applies, and a save never stores the
  copied move.

## Answered (Jess, 2026-11-29)
- Taunt: 2 s, cd 6 s. Mimic: 60 s copy, real moves only, no cooldown (the wait gates it).

- Crit stage 10%, cap stage 3; Dragon Cheer on the Gate system (no cooldown). Taunt hits everything around you, assumed the Growl and Leer ring at 120 px.

Nothing open. Decision 2026-11-29-141-part-d-rulings.

## Built (2026-11-29)
| Part | Code | Tests |
|---|---|---|
| D1 | statusBonus statuses; G.MoveEffects.statusBonusHolds (damage, leader opportunity) | move-intent barb-barrage rows (a power-120 baseline; the harness gains dmgVs and basePower) |
| D2 | special breaksGuard; Enemy.hurt throughShield; Player hurt skips reduction and shield | hit-parity: you -> wild Substitute, leader -> you shield and 50% reduction |
| D4 | G.Stages crit stage tracker (key critStage, cap 3, 10% each, typeStages); critOf adds it | stat-stage section 9; move-intent dragon-cheer rows |
| D5 | G.Status taunt; Enemy update skips band, flank, support, shield cast and haste pulse; GymLeader.due holds status moves | status-sliceD2 section 6; gym-leader section 12b; move-intent taunt rows |
| D6 | special mimic; copy on a move-sim hit of a Player entity, turned back in MoveEffects.upkeep | hit-parity section 9; move-intent mimic-waits |

Not built: a Taunt look while it lasts (only the landing popup), a crit stage chip on the HUD, Taunt on the old GymBrain bosses (their brain keeps its own moves), a leader's buff value for crit stages (0, as Speed).
