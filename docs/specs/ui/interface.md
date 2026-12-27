# Interface

The icon and text rules of the interface. The UI library (tools/library.html) owns the look. Tags (`[Approved]`, `[Open]`...) are defined in CLAUDE.md. Lines labelled "current behavior" describe what the code does
today and carry no tag; "placeholder behavior" is live but due to be redesigned.

Current behavior.

- **No emojis.** Pixel-art icons drawn in code (`js/ui/icons.js`):
  each move carries the **emblem of its type** (18) + a **badge of its
  family**; plus heart, glove, boot, clock, shield, sprout, magnet, book,
  coin, cards, berry, bomb, star, shiny sparkle, crown, Poke Ball...
- Menu and item icons also come from the PokeSprite atlas ('ps:' ids).
- Always at integer multiples of their resolution, so the pixel stays crisp.
- New user-facing text is authored in English; inherited Spanish strings are translated at runtime (CLAUDE.md).
