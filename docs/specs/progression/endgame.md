# Meta and endgame

The approved endgame that is not built yet. Tags (`[Approved]`, `[Open]`...) are defined in CLAUDE.md. Lines labelled "current behavior" describe what the code does
today and carry no tag; "placeholder behavior" is live but due to be redesigned.

Recorded from QA-08 (2026-10-28) and Q9 to Q11. Every `[Approved]` line is approved, not built (code differs, see TODO: none of it exists). The loop rules it builds on (six loops per region, Return Home, Next Region, Unlock Safeties, Keep Going) are owned by docs/specs/progression/boss-rework.md section 4a.

- **Legendary Boss** `[Approved]`: once a player beats the final Post Gym Boss on Loop 6 AND has completed every earlier loop in the same run (no return to the main menu), they are offered a Legendary Boss: a unique arena against a Legendary Pokemon of the region. Win: that Legendary is added to the player's Pokedex as a selection for future teams. Lose: back to the main menu with the Loop 6 completion bonus.
- **The Climb** `[Approved]`: defeating every region's Legendary Boss tells the player "Arceus awaits" and unlocks The Climb, a playthrough of every region through all 6 loops on a single team. The team is locked in once chosen; changing any member erases all Climb progress. A completion point is earned for each region cleared from Loop 1 through Loop 6.
- **Arceus** `[Approved]` (Q10): the 9th completion point of The Climb teleports the player to the Arceus arena for a unique hand-authored encounter. This replaces the earlier gate "own every legendary".
- **Descendant Mutation** `[Approved]` (Q9): beating Arceus awards a Descendant Mutation: your mon's moves and typing go to another mon (a Pokemon not on the team). That unique copy keeps them for later runs. This reverses the earlier inheritor graft.
- **Other endgame items** `[Proposed]` (Q11):
  - Shiny tiers: beating all six loops, and separately sweeping all of a region's legendaries, each unlock a universal shiny palette-and-effect tier per region.
  - Gold-toll re-challenge: re-challenging a legendary costs an expensive gold toll (balancing deferred).
  - Uber modifiers: Arceus unlocks Uber-tier difficulty modifiers above the base skull-style modifiers (content to be brainstormed).
  - Per-region legendary counts: Kanto and Johto five each, Hoenn eight, Sinnoh and Unova nine each, Kalos three, Alola, Galar and Paldea eleven each.
  - One-sitting achievement: a separate achievement for clearing all six loops in one sitting.
