# Shinies

How a shiny Pokemon appears and what it gives. Tags (`[Approved]`, `[Open]`...) are defined in CLAUDE.md. Lines labelled "current behavior" describe what the code does
today and carry no tag; "placeholder behavior" is live but due to be redesigned.

Current behavior.

- **Wild:** each enemy has a **1/4096** chance of being shiny (bosses too).
  It sparkles, has double health, gives x5 experience, does not vanish even if you
  move away, and an arrow at the edge of the screen tells you where it is.
  **If you beat it, you keep it** as one shiny copy in your box, and its species counts as owned in the
  Pokedex. A repeat is one more shiny copy. If every box is full, the copy is sold for its sell price.
- **Collection:** on the card of a Pokemon whose shiny you have there is a
  **Normal / Shiny** selector; you choose a companion in the version you want.
- 958 of the 966 Pokemon have an authentic shiny sprite from SpriteCollab.
- Shiny tiers from loops and legendaries: `[Proposed]`, docs/specs/progression/endgame.md.
