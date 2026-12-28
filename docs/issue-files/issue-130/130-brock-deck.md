# 130: The map and the deck of Brock, loop 1 (talks 11 and 12)

Design talks between Jess and the AI agent on 2026-12-27 and 2026-12-28 (Claude Code). This file holds the first leader deck of the room card method. It is not a spec, and no code uses it.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

Each number in this file is a placeholder.

## The map (Jess)

- The board is 5 x 5.
- On loop 1, Brock has only Geodude.
- The player starts the run with the three starters of the region.
- The plan of Brock is the grind. In his rooms, the team loses HP before the Gym.
- The biome of a map sets its wild Pokemon. The map of Brock has Rock and Ground Pokemon from Gen 1, and some locals.

| Owner of the room | Rock and Ground | Locals |
|---|---|---|
| Brock | 70% | 30% |
| Player | 50% | 50% |

Pokemon for the two groups (Idea):

| Group | Common | Less common |
|---|---|---|
| Rock and Ground | Geodude, Sandshrew, Diglett | Cubone, Rhyhorn, Onix, Omanyte, Kabuto, Aerodactyl |
| Locals | Pidgey, Rattata, Caterpie, Weedle, Nidoran | Mankey, Pikachu |

## The deck (Jess)

| Card | Type | Rarity | Copies |
|---|---|---|---|
| Blank room | Room | Common | 10 |
| Scry 1 | Action | Common | 2 |
| Draw 1 | Action | Common | 2 |
| 3 Elite Geodudes | Room | Uncommon | 5 |
| 1 Strong Elite Geodude | Room | Uncommon | 3 |
| Move a room | Action | Uncommon | 3 |
| The wild Pokemon start with Defense Curl | Room | Rare | 3 |
| 1 Strong Elite Onix | Room | Rare | 2 |
| Your next room is 1.5x | Action | Rare | 2 |
| No berries | Room | Rare | 4 |
| Sandstorm | Room | Legendary | 2 |
| Brock | Class | Unique | 1 |
| Rock Tomb | Action | Unique | 1 |
| **Total** | | | **40** |

- A blank room of Brock is not empty. It has a full fight at the 70% and 30% split.
- The deck has no Response cards.

## Rock Tomb (Jess)

- The card seals the active Pokemon of the other side. The Pokemon goes to the bench.
- Until the Gym fight ends, the owner cannot swap to the sealed Pokemon and cannot touch its items.
- If the card seals the last Pokemon that can fight, the run ends.
- The card can drop from Brock. The copy of the player does the same thing to the team of a leader.
- If the copy of the player seals the only Pokemon of a leader, the player wins the Gym at once.

Ideas for Rock Tomb:

- The card stage uses the Pokemon that is active when the timer ends. Thus the player can put a weak Pokemon there first.
- The game warns the player who has only one Pokemon that can fight.

## The Class card: `Brock` (Jess, talk 12)

The text of the card:

> **Brock** (Class, Unique)
> Your Pokemon have *thorns: 1.0x*.
> Attacks by your Pokemon cannot reduce a Pokemon's HP below 1.
>
> ***Thorns: N***: When an attack reduces this Pokemon's HP, the attacker loses HP equal to the HP lost times N. This is not an attack.

- The card is Brock himself: he endures, and the damage goes back to the attacker.
- When Brock plays the card, it applies only to his Gym team. He does not own the wild Pokemon.
- When the player plays the card, it applies to the team of the player.
- Example: Squirtle deals 12 HP to Geodude. Then Geodude immediately deals 12 HP to Squirtle.
- Thorns can make a Pokemon faint, because thorns are not an attack. Burn and poison can also make a Pokemon faint.
- The card replaces the two older candidates, Rocky Road and Sturdy.

## Open

- [Open] The first half of the deck. The base deck in `130-card-design.md` probably replaces it (Jess). We come back to this item later. Brock now has 10 blank rooms, 5 rooms of 3 Elites and no "Turn a room" card.
- [Open] The HP of Geodude at the Gym. The thorns need a leader that has about the same HP as one starter. The rule from talk 7 in `130-room-cards.md` removes the survivor multipliers on HP. The agent thinks that this change includes the x16 of Brock (`hpMult` in `js/data/gyms.js`).
- [Open] An enemy at 1 HP that does not attack. If the player has the card, such an enemy can stay alive with no end.
- [Open] The points of the Class card (1 level or more) and its drop rate.
- [Open] A literal text for each other card in the deck. For example, "Your next room is 1.5x" does not give the value that changes.
- [Open] The points of each card.
- [Open] The adjacency effects of the rare and legendary rooms.
- [Open] The drops of an Elite in a leader room. In the current game, each Elite drops a berry, and three berries work against the grind.
- [Open] The difference between an Elite and a Strong Elite.
- [Open] The drop rate of Rock Tomb.
