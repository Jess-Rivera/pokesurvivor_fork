# Item rules

The item tiers, slots, drop sources and shop tabs. The generated list of every item is docs/specs/items/items.md. Tags (`[Approved]`, `[Open]`...) are defined in CLAUDE.md. Lines labelled "current behavior" describe what the code does
today and carry no tag; "placeholder behavior" is live but due to be redesigned.

`[Approved]` Three tiers, split by where the item lives and how it reaches the player (2026-10-20, Jess decided). Catalog and numbers: current value, see js/data/items.js and js/data/ground-items.js.

- **Ground items** `[Approved]`: activate on contact, never stored. X stat items, medicine berries, type-guard berries, pinch berries and drop-chance berries. The same item renews its timer; different items stack.
- **Berry bag** `[Approved]`: status berries auto-consume to negate the matching status. One team-wide slot at the start, up to 4. Lum covers the six main statuses and is spent last. A full bag leaves the pickup on the ground.
- **Pokemon items** `[Approved]`: each Pokemon holds ONE. A found item goes to the active Pokemon (swap prompt if it already holds one). Held effects work only while the holder is the active Pokemon. Items move between teammates on the pause team sheet.
- **Team items** `[Approved]` (player-facing name for the run tier): run-long items shared by the whole team.
  - Slots: 1 at the start, up to 4, bought in order in the Shop (Character Upgrades tab).
  - Unlock: picking one up in a run unlocks it for good, even if you leave it. Every account starts with Lucky Egg and Amulet Coin unlocked.
  - Loadout: chosen per slot on the Inventory screen and equipped at run start; in-run finds then open the chooser.
  - Stones `[Approved]` (CP5-3): one Power Stone per type. Your attacks of that type ignore enemy resistance AND immunity. Only one Stone at a time; a Stone found while holding a Stone always opens the chooser and can only replace the held Stone.
  - Sharp Scissors and Brass Knuckles `[Approved]` (as built, CP5-1): speed (Scissors) or damage (Knuckles) scales with lost team HP, from 1.0x at full team HP up to 2.0x at a low team-HP floor. They need a roster of 3 or more. Current value: see js/data/items.js (teamHpMul, HP_SCALE_MIN, HP_TEAM_MIN).
  - Snowball Badge, Re-Do, Pikachu's Tear `[Approved]` (as built, CP5-2): Snowball Badge adds damage for the total HP of everything slain; Re-Do revives the whole team once per run when the last Pokemon faints; Pikachu's Tear boosts damage and speed for each fainted teammate.
  - Round Glasses `[Approved]`: crit chance may exceed 100%; a crit on a move over 100% re-casts it 0.2 s later for free with the chance reduced by 100 points. Code differs, see TODO (not built).
- **Drop sources** `[Approved]`: ground items from wild kills (a small extra roll), chests and elites (a guaranteed Oran Berry plus one roll). Pokemon items from chests, elites (a 50% roll) and the gym leader's guaranteed item. Team items from a small chance on the gym leader's item (placeholder) and the Shop. Current value: see js/data/items.js (RUN_CHANCE) and js/systems/elites.js.
- **Shop** `[Approved]`: the Main Menu Shop has four tabs: Pokeballs, Character Upgrades, Team Items and TMs. Character Upgrades sells the team item slots and the Berry bag slots (slots 2 to 4 of each, the same prices). Team Items sells each team item that is not unlocked (flat price), evolution items and fatigue items. Purchases use the in-game confirm dialog. Prices: current value, see js/data/items.js (TEAM_ITEM_PRICE, SLOT_PRICES).
