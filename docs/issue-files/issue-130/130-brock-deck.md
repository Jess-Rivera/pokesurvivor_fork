# 130: The map and the deck of Brock, loop 1 (talk 11)

Design talk between Jess and the AI agent on 2026-12-27 (Claude Code). This file holds the first leader deck of the room card method. It is not a spec, and no code uses it.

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
| The Class card of Brock | Class | Unique | 1 |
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

## The Class card (Open)

Jess wants a new Class card, because the old one (his rooms cannot move) fits a wall and not a grind. The two candidates are ideas of the agent:

| Candidate | Effect for Brock | Effect for the player | Weak point |
|---|---|---|---|
| Rocky Road | Each room on the board has only Rock and Ground Pokemon | Each room has only locals, and no Pokemon of the type of the leader | Less known than Sturdy |
| Sturdy | A hit that would make a Pokemon faint from full HP leaves it at 1 HP. It applies to the wild Pokemon and to Geodude. | The same effect for the team | It has an effect only if one hit is enough to make the Pokemon faint |

The agent proposes Rocky Road, because it changes each room each time.

## Open

- [Open] The Class card: Rocky Road, Sturdy or a different effect.
- [Open] The points of each card.
- [Open] The adjacency effects of the rare and legendary rooms.
- [Open] The drops of an Elite in a leader room. In the current game, each Elite drops a berry, and three berries work against the grind.
- [Open] The difference between an Elite and a Strong Elite.
- [Open] The drop rate of Rock Tomb.
