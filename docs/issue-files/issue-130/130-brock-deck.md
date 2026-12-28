# 130: The map and the deck of Brock, loop 1 (talks 11, 12 and 14)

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

## Who Brock is (Jess, talk 14)

Brock is the wall and the caretaker. He is gym 1, so his deck stays simple.

## The deck (Jess, talk 14)

This deck replaces the first draft from talks 11 and 12. It is the shared base (`130-card-design.md`), and it has more base rooms and more rooms of 3 Elites.

| Card | Type | Rarity | Copies |
|---|---|---|---|
| Base room | Room | Common | 10 |
| Scry 1 | Action | Common | 2 |
| Draw 1 | Action | Common | 2 |
| 3 Elite Geodudes | Room | Uncommon | 5 |
| 1 Strong Elite Geodude | Room | Uncommon | 2 |
| Move a room | Action | Uncommon | 3 |
| Turn a room | Action | Uncommon | 3 |
| 1 Strong Elite Onix | Room | Rare | 2 |
| Nurse Joy's Spare Bedroom | Room | Rare | 3 |
| RockSlide | Room | Rare | 3 |
| Mine | Room | Rare | 3 |
| Rock Tomb (the TM card) | Action | Unique | 1 |
| Brock | Class | Unique | 1 |
| **Total** | | | **40** |

- A base room of Brock is not empty. It has a full fight at the 70% and 30% split.
- The deck has no Response card, no Legendary card and no card that searches the deck.
- Only 11 of the 40 cards have a special rule. Thus the player sees about 4 of them on a map.
- Brock draws his Class card on about 38% of the maps. The estimate uses 15 cards for each map.

### Nurse Joy's Spare Bedroom (Jess)

> **Nurse Joy's Spare Bedroom** (Room, Rare)
> This room has no wild Pokemon. It has a PokeCenter that can be used any number of times.
> When this PokeCenter heals HP, each of the owner's Pokemon gains that much max HP until the map is completed.
> Adjacency: a roll from the pool (1 to 2%).

- The card is an exception to the rule that a leader center has only bad effects.
- Thorns return each HP that Geodude loses. Thus each HP that the player heals here costs 1 more HP at the Gym, if the Class card is in play.
- Example: each starter has 100 HP, and Geodude has 100 HP. If the player heals 200 HP, Geodude has 300 HP. A win by attacks then costs all the HP of the team.
- Idea: the PokeCenter shows the HP of Geodude.

### RockSlide (Jess)

> **RockSlide** (Room, Rare)
> Every wild Pokemon in this room is from the Geodude line, and starts with Defense Curl.
> Your first kill starts a chain. The chain ends when 2 seconds pass without a kill. Your next kill starts a new chain.
> When a chain ends, 1 new Geodude spawns for each wild Pokemon still in this room that you attacked during the chain.
> Each wild Pokemon can cause only 1 new Geodude. The new Geodudes cannot cause any.
> Adjacency: a roll from the pool (1 to 2%).

- The new Geodudes pay XP and Silver.
- The limit of 1 for each wild Pokemon is from the agent. It stops an endless farm. A room of 6 Geodudes has 11 kills at most.

### Mine (Jess)

> **Mine** (Room, Rare)
> Each Pokemon that faints in this room grants each of the owner's Pokemon 1 stack of *Gem Encrusted*.
> Adjacency: a roll from the pool (1 to 2%).

> ***Gem Encrusted***: This Pokemon has 0.5% increased Defense and Special Defense per stack.
> While it has 1 or more stacks, each hit it takes gives its next attack 5% increased damage.
> When it attacks, it loses all its stacks. All stacks end when the map is completed.

- An attack is a move that deals damage directly (`130-card-design.md`, "Card text"). Thus Defense Curl and thorns do not remove the stacks.
- Idea: the Leader AI must know how to wait. If it attacks at once, it loses the stacks.

## Rock Tomb (Jess)

- The active Pokemon of the other side becomes *Entombed*. The Pokemon goes to the bench.
- Until the Gym fight ends, the owner cannot swap to the Entombed Pokemon and cannot touch its items.
- If the card entombs the last Pokemon that can fight, the run ends.
- The card can drop from Brock. The copy of the player does the same thing to the team of a leader.
- If the copy of the player entombs the only Pokemon of a leader, the player wins the Gym at once.

Ideas for Rock Tomb:

- The Card Phase uses the Pokemon that is active when the timer ends. Thus the player can put a weak Pokemon there first.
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

## Energy, difficulty and signature tags (Idea, talk 15)

Jess: the numbers of the table can change later (#265). A room is hard at a difficulty of 3 or more. A small bad effect from an adjacency cell adds 1.

| Card | Energy | Difficulty | Signature |
|---|---|---|---|
| Base room | 1 | 0 | No |
| Scry 1, Draw 1 | 1 | None | No |
| Move a room, Turn a room | 2 | None | No |
| 1 Strong Elite Geodude | 2 | 2 | No |
| 3 Elite Geodudes | 2 | 3 (hard) | No |
| Mine | 3 | 1 | No |
| RockSlide | 3 | 2 | Yes |
| 1 Strong Elite Onix | 3 | 3 (hard) | No |
| Nurse Joy's Spare Bedroom | 3 | 0, and it does not count as a clear | Yes |
| Rock Tomb | 6 | None | Yes |
| Brock | 8 | None | Yes |

- The average card costs 2.2 energy. A full hand costs about 11, and Brock has 10 energy in Card Phase 1.
- Mine has no signature tag, because one attack removes all the stacks. A player attacks all the time.
- Rock Tomb keeps its effect for the player (Jess). It is Unique, and its drop rate is the control.

## Open

- [Open] The HP of Geodude at the Gym. The thorns need a leader that has about the same HP as one starter. The rule from talk 7 in `130-room-cards.md` removes the survivor multipliers on HP. The agent thinks that this change includes the x16 of Brock (`hpMult` in `js/data/gyms.js`).
- [Open] An enemy at 1 HP that does not attack. If the player has the card, such an enemy can stay alive with no end.
- [Open] The energy cost of the Class card and its drop rate.
- [Open] The energy cost of each card.
- [Open] The drops of an Elite in a leader room. In the current game, each Elite drops a berry, and three berries work against the grind.
- [Open] The difference between an Elite and a Strong Elite.
- [Open] The drop rate of Rock Tomb.
- [Open] The numbers of Gem Encrusted. 10 kills give only 5% more defense, and the first attack removes it.
