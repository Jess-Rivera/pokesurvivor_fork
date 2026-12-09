---
title: "#238 Level-up card colors: family ramps, the Vitamins dither and the stat step (Jess)"
date: 2026-12-08
issues: [238, 126]
area: ui
canonical: "this file."
---
# 2026-12-08: #238 Level-up card colors (Jess)

- The Unified color ramps get the header "Base" on the Unified page of the board. The board gives them the copy names `color.baseRed.*`, `color.baseBlue.*`, and so on. The game tokens keep their names (`color.red.*` in `js/ui/lib/tokens/tokens.js`), and the code does not change.
- The family colors replace `TEAM_COLOR` in `js/systems/levelup.js`:

| Family | Token |
|---|---|
| General | `color.type.normal.*` |
| Space | `color.baseBlue.*` |
| Delivery | `color.baseGreen.*` |
| Payload | `color.baseRed.*` |

- A Type Damage card is in the General family, but it MUST use the color of its type (`color.type.*`).
- The Pick a Vitamin card uses an ordered dither of three colors (Jess 2026-12-08: not a smooth gradient). The dither uses 2 px pixels and a 4 x 4 Bayer pattern. The middle 70% of the way between two colors dithers, and the remainder is solid. Each color is the stat color (`color.stat.*`) of one of the three stats that the card offers.
- On the Vitamins step, each stat row uses its stat color (`color.stat.hp.*`, `color.stat.speed.*`, and so on). Its icon is the pokesprite item sprite (`medicine.hp-up`, `medicine.zinc`, and so on). Its background MUST use the `.dark` tone, so that the sprite shows clearly.
- This ruling replaces the open question about one orange for Payload and Protein. Payload is red, and Protein takes the Attack stat color.

Canonical: this file.
