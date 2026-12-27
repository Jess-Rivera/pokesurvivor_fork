# Balance: progression

Tuned numbers and their reasons for level-up cards, per-copy upgrades, friendship, fatigue, IVs, natures and EVs. The conventions are in docs/specs/balance.md.

## Upgrades
(none tuned yet) 2026-10-18: the old in-run stat cards and move evolutions were removed; the new stat cards and mechanic cards (slice 2) get their first numbers then, from G.Log.pacing().
- Level-up reroll (#238, Jess 2026-12-08; TUNE): on a reroll, each card that was on the screen weighs 6 times less than
  a new card (REROLL_SHOWN_WEIGHT_DIVISOR in js/systems/levelup.js). A family's own weight shrinks by the same share
  of its cards' weight. The cards are weighted down, not removed, so a small pool still fills the hand of 3.

## Per-copy upgrades (#97 slice C, built 2026-11-26; [Proposed], TUNE with #166 data)
- Numbers: "97-upgrade-system-design.md" "Numbers (draft)", in js/data/upgrades.js. Base stat +1.5% a level (10),
  Critical Hit +2% (5), Reflexes -2% move cooldowns (5), Regeneration++ +0.1% max HP a second (5), Starting Moves (2).
- Prices: base stats 50 growing x1.6, the other three 100 growing x2, Starting Moves 300 then 2,000; each listed
  3-star price rounded to 10, then times BST stars / 3 (3 to 7), rounded to 10.
- The old Magnet, Fortune, Card Reroll and Veto levels are not read (pickup radius 120 px flat, x1 coins, 0 bought
  rerolls) until Character Upgrades.

## Friendship and fatigue (#139 8c, ruled 2026-11-29; TUNE, sim: tools/friendship-sim.js)
- Built 2026-11-30: part 1, the run-end change and recovery (G.Friendship.TUNE in js/systems/friendship.js); part 2,
  the items (G.FatigueItems.LIST in js/systems/fatigue-items.js: share and price per item). An item never takes
  fatigue from above 0 to 0 (floor 0.01%); Shift uses up to 10, stopping when the next would not lower it.
- Friendship per run end: +0.75 a field minute, a bench minute half that; -0.375 a fainted minute, -10 a faint; no
  caps. Common line (base 70 to 160): 120 field minutes, about 2 back-to-back 120 minute runs on a team of 3.
- Fatigue: +0.4% a field minute, +0.2% a bench minute, -0.4% a minute of a run sat out. Gains x (1 - 0.5 x fatigue),
  from 80% x 0.5 down to x 0.1; losses x (1 + 0.5 x fatigue). Team of 3, 60 minute runs: +16% a run.
- Items: Moomoo Milk 20%, Lava Cookie 30%, Old Gateau 50% of current fatigue; [Proposed] 1,000 / 2,000 / 4,000
  PokeCoins (approved as the start, decision 2026-11-29-139-8c-opening-rulings D7). Luxury Ball 1.5x gains once
  catchable.
- Feat flags (decision 2026-11-29-139-8c-feat-lines; G.EvoFlags TUNE in js/systems/evo-flags.js): Pawmot
  movingSeconds 180 (moving on the field in one run); Maushold runLevel 25. Annihilape and Wyrdeer 20 uses in one run
  when #178 lands; Alcremie stubbed (decision 2026-11-30-139-8c-part-4-rulings).

## IVs and natures (feature/pokeboxes, pokebox step 4, built 2026-11-04; TUNE by feel)
- Mainline: stat = floor((2B + IV) x L / 100) + 5, then x1.1 raised / x0.9 lowered, rounded down (HP: IV only, never a nature). Enemies 0 IV, neutral (D2), so an average copy is a small net player buff.
- Size vs today (base 80): IV 15 +0% / +7% / +8% at L5 / L25 / L50; IV 31 +8% / +16% / +18%; IV 31 raised +15% / +27% / +29%; IV 0 lowered -15% / -11% / -11%. HP base 80: IV 31 +4% / +9% / +11%.
- Movement (D3, through the 0.7x to 1.3x curve, history): base Spe 65 went 96.6 px/s (IV 0, lowered) to 131.8 (IV 31, raised) around a plain 107.0. Since #123 (0.95x to 1.05x): 101.8 to 112.3; base 30 and base 100 sit on the band's ends (101.7, 112.3) whatever the IV. Speed investment now shows mostly in dodge recharge: base 65 IV 31 raised 5.9 s, IV 0 lowered 7.7 s.

## EVs (feature/pokeboxes, pokebox step 5, built 2026-11-04; TUNE before playtesters)
- Earning (map F1, Jess 2026-11-04): a defeated enemy adds its species' typed mainline yield x a class rate to six run banks, in thousandths. Rates: wild 1/1000, elite 1/500, gym 1x (full yield), shiny x2 of its class (EV_RATE and SHINY_EV in js/systems/copies.js). Golden and thief units count as wild. Fractions and ungiven EVs are lost at run end.
- Size (estimates: Kanto mean yields, 1.7 kills/s): wild-only 10 min run 0 whole EVs, 30 min ~3, 60 min ~9; each gym mon beaten adds 1 to 3 at 1x, so gym wins carry the progression.
- Effect: 252 EVs in one stat, base 80, 0 IV: +29% / +33% / +36% at L10 / L25 / L50 (HP +17% / +20% / +22%). Movement with 252 Speed EVs: base 30 76.0 -> 100.9 px/s, base 65 107.0 -> 135.0, base 100 136.0 -> 138.6.
