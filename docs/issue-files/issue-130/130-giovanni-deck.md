# 130: The map and the deck of Giovanni, loop 1 (talk 14)

Design talk between Jess and the AI agent on 2026-12-28 (Claude Code). This file holds the eighth leader deck of the room card method. It is not a spec, and no code uses it.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

Each number in this file is a placeholder.

## Who Giovanni is (Jess)

Giovanni is about two things: he gambles, and he kills.

The agent gave the facts about the source games from memory.

## The Class card: `Giovanni` (Jess)

> **Giovanni** (Class, Unique, *Team Rocket*)
> Each Pokemon you defeat pays Silver and PokeCoin at a random multiplier from 0.5x to 2.0x.
> After you play this card, each Pokemon defeated on this map grants each of your Pokemon 1 stack of *Silver Tipped*.
> You gain 1% increased XP for each room cleared on this map. This resets to 0 when your active Pokemon loses HP.
> You cannot swap your active Pokemon unless an enemy Pokemon has fainted since it entered the field. When it faints, your next Pokemon enters as normal.
> If the player does not have all of the first 7 badges, the leader's Pokemon deal 100% increased damage for each missing badge.

> ***Silver Tipped***: This Pokemon deals 1% increased damage per stack. When it loses HP, it loses all its stacks. All stacks end when the map is completed.

- "You" is the owner of the card. The last line is the exception: it always applies to the player and the leader.
- The kills of the two sides count. Thus the kills of the player make Giovanni stronger.
- Kills before the play of the card do not count.
- Each Pokemon has its own stacks. The number of stacks has no cap.
- Badges reset on loop 2. Thus a player who plays this card early makes the leader much stronger.
- The Sabrina offers give no badge (`130-sabrina-deck.md`). A player who takes one has a missing badge at Giovanni.

| The player plays the card at | Missing badges | Damage of the leader |
|---|---|---|
| Gym 1 | 7 | x8 |
| Gym 3 | 5 | x6 |
| Gym 5 | 3 | x4 |
| Gym 7 | 1 | x2 |
| Gym 8 | 0 | x1 |

Notes (Idea):

- The average of the random multiplier is 1.25x. Thus the gamble helps the owner.
- The number of wild Pokemon in a room sets the strength of the deck. After 6 cleared rooms, 10 Pokemon per room give x1.6 damage, and 60 per room give x4.6. The agent proposed a cap of 100 stacks, and Jess said no.

## The map (Jess)

- The board is 6 x 6. It is small on purpose.
- Each height is -1. Thus each number on a room card is x0.8, and each room loses 1 random adjacency cell.
- The wild Pokemon are 35% Ground, 35% Team Rocket and 30% locals.

Pokemon for the three groups (Idea):

| Group | Common | Less common |
|---|---|---|
| Ground | Sandshrew, Diglett, Cubone | Sandslash, Dugtrio, Marowak, Rhyhorn |
| Team Rocket | Rattata, Zubat, Ekans, Koffing | Raticate, Golbat, Arbok, Weezing |
| Locals (Viridian and Route 22) | Pidgey, Spearow, Nidoran F, Nidoran M | Pidgeotto, Fearow, Nidorina, Nidorino |

## The deck (Jess)

Rocket Hideout replaces the base room of the base (`130-card-design.md`).

| Card | Type | Rarity | Copies | *Team Rocket* tag |
|---|---|---|---|---|
| Rocket Hideout | Room | Common | 10 | Yes |
| Scry 1 | Action | Common | 2 | No |
| Draw 1 | Action | Common | 2 | No |
| 3 Elite Rhyhorn | Room | Uncommon | 3 | No |
| Move a room | Action | Uncommon | 3 | No |
| Turn a room | Action | Uncommon | 3 | No |
| The House Always Wins | Action | Rare | 3 | Yes |
| Team Rocket's Payroll | Response | Rare | 5 | Yes |
| Bad Batch | Response | Rare | 2 | Yes |
| Silver Plating | Action | Legendary | 2 | Yes |
| Money Buys Happiness | Action | Legendary | 3 | Yes |
| Fissure (the TM card) | Action | Unique | 1 | Yes |
| Giovanni | Class | Unique | 1 | Yes |
| **Total** | | | **40** | |

The deck has 13 Rooms, 19 Actions, 7 Responses and 1 Class card. Each card that is not a base card has the *Team Rocket* tag.

### Rocket Hideout (Jess)

> **Rocket Hideout** (Room, Common, *Team Rocket*)
> This is a base room.
> When you place it, you may place a second copy on another legal cell. The second copy costs 0 energy and does not make another copy.

- Idea: the second copy can go next to the first one.
- The game places the Gym when only one legal cell remains. Thus a full board can force the Gym.

### The House Always Wins (Jess)

> **The House Always Wins** (Action, Rare, *Team Rocket*)
> Choose a common room on the board. It gains the next line.
> Each Silver earned in this room grants each of the owner's Pokemon 1 stack of *Silver Tipped*.

- "The owner" is the owner of this card. The Silver of each side counts.
- In the current game, a kill pays 1 Silver. Thus a kill in this room gives 2 stacks when the Class card is in play.

### Team Rocket's Payroll (Jess)

> **Team Rocket's Payroll** (Response, Rare, *Team Rocket*)
> Play this card when your opponent plays a card.
> You may search your draw pile for a card that has the *Team Rocket* tag. Put it into your hand. Then shuffle your draw pile.
> That card is not discarded from your hand at the end of this Card Phase.

- The job of the card is to find the Class card early.
- The chance that Giovanni drew the Class card or a Payroll is 58% after Card Phase 1. It is 85% after Card Phase 2 and 95% after Card Phase 3. The estimate uses 5 new cards for each Card Phase.

### Bad Batch (Jess)

> **Bad Batch** (Response, Rare, *Team Rocket*)
> Play this card when your opponent plays a card that heals HP or gives HP regeneration.
> Until the map is completed, each heal from that card deals that amount as damage instead.
> Each HP regeneration from that card removes HP at the same rate instead.
> This can make a Pokemon faint. It does not change revives.

- The amount is the number on the card, not the HP that the heal restores. Thus a changed regeneration also hurts a Pokemon at full HP.
- The card works on each card type. A Class card is not canceled, so that rule stays.

### Silver Plating and Money Buys Happiness (Jess)

> **Silver Plating** (Action, Legendary, *Team Rocket*)
> Choose a Pokemon that has 1 or more stacks of *Silver Tipped*.
> Until the map is completed, when that Pokemon loses HP, it loses only 1 stack of *Silver Tipped* instead of all its stacks.

> **Money Buys Happiness** (Action, Legendary, *Team Rocket*) *Consumable*
> The next time your active Pokemon would faint, you remove a total of 100 stacks of *Silver Tipped*.
> You remove them from your Pokemon that have not fainted. This includes the Pokemon that would faint.
> If you do, that Pokemon is revived at full HP with no statuses, and the Gym does not end.

- The definition of *Consumable* is in `130-sabrina-deck.md`.
- Many small hits are the answer to Silver Plating, because each hit removes a stack.

The agent read Money Buys Happiness as follows (Idea):

- If the side has fewer than 100 stacks, it loses no stacks, the Pokemon faints, and the copy is used.
- The owner chooses the Pokemon that lose the stacks.

### Fissure (Jess)

> **Fissure** (Action, Unique, *Team Rocket*)
> Choose one of your Pokemon. Until the map is completed, it knows Fissure, in an empty move slot or in place of a move.
> If that Pokemon is a Team Rocket Pokemon, its Fissure instead can be used once per map, and each Pokemon that it hits faints. This ignores immunities and affects every Pokemon.

> ***Team Rocket Pokemon***: a Pokemon that Giovanni owns. A Pokemon that was caught on his map is also one, if a Team Rocket member had its species in an official source.

- "Every Pokemon" includes wild Pokemon, Elites, the Pokemon of a leader and the Pokemon of the player.
- The official sources include the games and the anime.
- In the current game, Fissure can make only a wild Pokemon faint. This card is an exception.
- Idea: when the map is completed, the replaced move returns.

## Open

- [Open] The list of species for Team Rocket Pokemon, with a check of the sources.
- [Open] The number of wild Pokemon in a room.
- [Open] The energy cost of the Class card and its drop rate.
- [Open] The energy cost of each card.
