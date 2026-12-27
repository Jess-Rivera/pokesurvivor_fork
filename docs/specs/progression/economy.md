# Economy and upgrades

PokeCoins, permanent upgrades, level-up cards, quests and the profile. Tags (`[Approved]`, `[Open]`...) are defined in CLAUDE.md. Lines labelled "current behavior" describe what the code does
today and carry no tag; "placeholder behavior" is live but due to be redesigned.

In-run progression (level curve, gyms, badges, elites, Elite Four, end of region, loops): docs/specs/progression/boss-rework.md. Items: docs/specs/items/item-rules.md.

## Poke-coins
Current behavior. On finishing a run: `time/5 + defeated/4 + 80 per boss + coins collected`,
times 1.5 while the run holds the Amulet Coin. "Per boss" now counts overworld elites and gym leaders. New account: 500 as a gift.
Coins buy the permanent upgrades, everything in the Main Menu Shop (its tabs are Pokeballs, Character Upgrades, Team Items
and TMs) and more Pokebox boxes. Prices: docs/specs/items/balance.md.

## Permanent upgrades, per copy
Current behavior (#97). Each upgrade is bought with PokeCoins for one copy, in the Team menu's Upgrade popup, and it is lost if the copy
is sold or released. Prices, steps and level bands: current value, see js/data/upgrades.js and docs/specs/progression/balance.md
"Per-copy upgrades" (the numbers are `[Proposed]` until #166 has run data).

- **Base stats** (10 levels each): HP++, Atk++, Def++, Sp.Atk++, Sp.Def++ and Speed++.
- **Power** (5 levels each): Critical Hit++, Cooldown++ and Regeneration++.
- **Starting Moves** (2 levels): Starting Move Choice, then Second Starting Move. Both can be bought now, and they start to act
  with the start move picker (#150).
- The level caps of the base stats and the power upgrades open as the copy's OOR level rises. A price follows the species' base stat total.
- The old per-species upgrades, and the account-wide Magnet, Fortune, Card Reroll and Veto levels, are no longer read. Those four
  return as Character Upgrades (#172).

## Level-up and in-run upgrades
`[Approved]` (team cards, slice 5b, Jess 2026-10-30 and 2026-10-31; the family draft and unlimited upgrades carry over from the 2026-10-18 upgrade rework). Card rules: combat-architecture D4.
History (removed in slice 7b-2a, 2026-11-01): the per-move mechanic cards, the per-Pokemon stat cards and the scoped type or move-family cards (js/data/mechanics.js, js/data/kinds.js) are gone; the team cards replaced them.

- On leveling up: **1 of 3 cards**, drawn by family first (the team families General, Space, Delivery, Payload), then a card inside the family, so catalogue size does not skew the odds. Weights: current value, see js/systems/levelup.js (TEAM_W). A card is offered only when a team move can take it.
- **Moves have no level**; they hold any number of upgrades. Unlimited upgrades are the point: a framerate collapse at END GAME from a stacked build is intended, a collapse in a normal-length game is not.
- **Team cards**: every pick is team-wide for the run (one store per run; every member and every later move reads it, so a move learned later gets every card picked so far). Which moves a card touches comes from the move's own fields. General holds Gate Reduction, Duration Increase, HP Regen (benched only) and Vitamins (a pick of HP Up, Protein, Iron, Calcium, Zinc, Carbos for the whole team). Steps, caps and weights: current value, see js/systems/team-cards.js (slice 6 placeholders).
- **New moves** come from the shops, not from level-ups (Move Shop step 5, Jess 2026-11-05): the Move Trainer and TR Shop (js/systems/shops.js, js/ui/shop-ui.js, js/ui/run-shop-kit.js). Name, type, text and icon badge come from the move's resolved definition through G.MoveInfo. The New Move level-up card is gone.
- **Removed:** move evolutions, the nine old stat cards, the utility cards (cooldown, regen, pickup radius, XP, heal), and in slice 7b-2a the mechanic, stat and scoped cards.
- **Bond** `[Open]`: Bond = Slot Compression + Synergy; synergy rules, bond count per run and BOND_MAX are open. See TODO (Bond rework) and the board.

## Quests, achievements and profile
Current behavior.
- **3 daily + 2 weekly** (prize in coins); one daily can be
  rerolled per day. The same quests on any computer (seed per account).
- **Achievements** with a medal (bronze, silver, gold), prize and sometimes a
  **title**.
- **Public profile** (from the ranking or the friends list): 3 favorites,
  title, best records and the 8 best medals.
