# #238 Level-up screen: the icon list for the mockups

Date: 2026-12-07. Source: the card list in `js/systems/team-cards.js` (`CARDS`) and the Vitamin stats (`STATS`).

## Jess's design calls (2026-12-07)
- Design: the size of design C (Big Cards) and the look of design A (Shop Cards).
- Vitamin cards: each card takes the color of the stat that it increases.
- Next: Jess makes mockups that use the new icons. The build plan comes after the mockups.

## The new icons (done 2026-12-07)
- The 20 icons are in `assets/icons/upgrade-card-icons/`. Each icon is 64 x 64 px, white on transparent, as the type
  icons are.
- `tools/make_upgrade_card_icons.py` makes the icons from the primitives in `primitives/`. To change an icon, edit its
  primitive or a constant, then run the tool again. Do not edit the output PNG files.
- The layout (Jess 2026-12-08: the badge is a separate file):
  - Each drawing is centered in its icon. No icon contains the badge.
  - The badge is `upgrade-badge.png` (64 px high). The screen draws it at one position on each upgrade card. The
    badge sits at the top-right corner of the well, partly out of the well, and it has an ink outline.
  - On the 3 heart cards, the tool cuts the sign out of the heart center.
  - Pierce moves 0.04 of the icon side to the right (`OPTICAL_NUDGE_RIGHT`), because its two rings looked left of
    center. Its height does not change.
- File names: All Damage Up is `damage-up.png`. Attack Speed Up is `cooldown-rate-up.png`. Pick a Vitamin is
  `vitamin.png`, and the screen draws no badge on it.
- For the build: the icons are white. A CSS mask tint does not load on file://. Thus a card color MUST be baked into a
  copy, as `tools/make_learn_status_icons.py` does.

## Icons that existed before
| Card | Art |
|---|---|
| The 18 Type Damage cards | `assets/icons/types/` |
| The Vitamin step (HP Up, Protein, Iron, Calcium, Zinc, Carbos) | Item sprites in `assets/items/pokesprite-inventory.png` |

## Icons to make (20)
| Family | Card | What the card does |
|---|---|---|
| General | Stat Climb Speed Up | Stat boosts climb faster. |
| General | Stat Change Duration Up | Stat changes last longer. |
| General | Bench Regeneration Up | The bench Pokemon heal over time. |
| General | Pick a Vitamin | The card opens the stat choice. A generic bottle is possible. |
| Space | Size Up | The full attack area grows. |
| Space | Width Up | Cones open, and beams get thicker. |
| Space | Projectile Count Up | The move fires one more projectile. |
| Space | Pierce Up | Shots pierce one more foe. |
| Space | Chain Hops Up | Chains jump to one more foe. |
| Delivery | Range Up | Attacks reach farther, and shots fly farther. |
| Delivery | Impact Speed Up | Delayed hits land sooner. |
| Delivery | Projectile Speed Up | Shots and orbits move faster. |
| Delivery | Lifetime Up | Puddles, traps and zones last longer. |
| Delivery | Attack Speed Up | Moves fire more often. |
| Payload | All Damage Up | All moves hit harder. |
| Payload | Knockback Up | Hits push foes farther. |
| Payload | Ailment Chance Up | Status ailments land more often. |
| Payload | Heal Up | Drain moves and heal moves heal more. |
| Payload | Shield Up | Shields absorb more damage. |
| Payload | Recoil Reduction | The Pokemon loses less HP to recoil. |

## Possible bases
| Card | Base art |
|---|---|
| Stat Climb Speed Up | `assets/status/stat-up.png` and `assets/status/stats/` |
| Stat Change Duration Up | `assets/status/stat-up.png` and `assets/status/stats/` |
| Ailment Chance Up | The status icons in `assets/status/` (for example burn, poison and paralysis) |

## Optional
- One icon for each family chip: General, Space, Delivery and Payload.

## Open (Jess)
- Closed 2026-12-08: decision 2026-12-08-238-level-up-card-colors sets the family colors, the Vitamins gradient and the
  colors of the Vitamins step. The orange question is closed.
