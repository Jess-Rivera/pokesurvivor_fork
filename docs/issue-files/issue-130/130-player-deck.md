# 130: The starting collection of the player (talk 15)

> **History (2026-12-28).** The rules of the map-card system are in `docs/specs/world/map-cards.md`. If this file disagrees with the spec, the spec wins. This file still holds the list and the text of each card of the player.

Design talk between Jess and the AI agent on 2026-12-28 (Claude Code). The rules of the cards are in `130-card-design.md`. This file is not a spec, and no code uses it.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

Each number in this file is a placeholder.

## The collection and the deck (Jess)

- At the start of the game, the player picks a region. The player gets all 3 starters of that region.
- A run starts with the 3 starters. Later, the player brings a roster of 6 and swaps between them.
- The collection is permanent. Between runs, the player can change the deck that starts the run.
- The deck is part of the run build. During a run, the player buys or unlocks more cards.
- A tutorial shows the player how to add and remove cards. It uses the cards that the starters give.

| Part of the starting collection | Cards | In the default deck |
|---|---|---|
| Baseline | 30 | Yes |
| Theme cards: 4 copies for each of Fire, Grass and Water | 12 | No |
| Region cards: 1 copy for each of Fire, Grass and Water | 3 | No |
| **Total** | **45** | **30** |

The minimum deck is 40 cards. Thus the player adds 10 or more of the 15 starter cards in the tutorial.

Idea: the maximum is 60 cards, so a player can add all 15. The tutorial SHOULD show that a smaller deck draws its best cards more frequently.

### Temporary and permanent cards (Jess)

The source of a card sets how long it stays.

| Source | The card stays | Frequency |
|---|---|---|
| Other sources in a run | For that run | Usual |
| A leader drops one of its signature cards | In the collection | Incredibly rare |
| A rare shop upgrade that sells permanent unlocks | In the collection | Rare |

- A later pass gives some leader cards a signature tag. Only a card that has the tag can drop.
- Idea: the pass also makes sure that each tagged card is good for the player.
- Idea: each card shows if it is temporary or permanent.

## Baseline (30 cards)

Jess set the size of 30, and the 2 copies of Lost Pokemon and of Rescue. The other cards, copies and texts are the draft of the agent (Idea).

| Card | Type | Rarity | Copies | Draft text |
|---|---|---|---|---|
| Blank room | Room | Common | 4 | No text. It has a normal fight. |
| Silver room | Room | Common | 3 | Wild Pokemon in this room drop 1% increased Silver. |
| Berry room | Room | Common | 3 | When this room is cleared, 1 random berry appears in it. |
| Training room | Room | Uncommon | 2 | Wild Pokemon in this room give 2% increased XP. |
| PokeCenter | Room | Uncommon | 2 | This room has no wild Pokemon. It has a PokeCenter that can be used one time. |
| Lost Pokemon | Room | [Open] | 2 | This room has 1 Lost Pokemon. |
| Rescue | Room | [Open] | 2 | This room has 1 Pokemon to rescue. |
| Scry 1 | Action | Common | 2 | The same card as in the leader decks |
| Draw 1 | Action | Common | 2 | The same card as in the leader decks |
| Small heal | Action | Common | 2 | Your active Pokemon heals 20% of its max HP. |
| Move a room | Action | Uncommon | 2 | The same card as in the leader decks |
| Turn a room | Action | Uncommon | 2 | The same card as in the leader decks |
| Discard 1, draw 2 | Action | Uncommon | 2 | Discard 1 card from your hand. Then draw 2 cards. |
| **Total** | | | **30** | |

- The baseline has 18 Rooms and 12 Actions.
- A deck of 40 cards shows a Lost Pokemon or a Rescue on about 86% of the maps. The average is 1.5 for each map. The estimate uses 15 cards for each map.

## Theme cards (4 copies of each)

Jess: the theme cards are Rare, so the player learns the adjacency effects. The names, the texts and the numbers are the draft of the agent (Idea).

| Card | Type | Center | Adjacency |
|---|---|---|---|
| Ember Patch | Fire | This room has patches of embers. While your active Pokemon stands on one, its Fire attacks deal 30% more damage. | 2% increased XP |
| Tall Grass | Grass | This room has patches of tall grass. While your active Pokemon stands on one, its Grass attacks deal 30% more damage. | 2% increased berry drops |
| Shallow Pool | Water | This room has pools of water. While your active Pokemon stands in one, its Water attacks deal 30% more damage. | 2% increased Silver |

## Region cards of Kanto (Jess)

The three cards are Legendary and have the `extra-play` tag. A starter inspires each card, but each of your Pokemon can use the effect.

> **Tail Flame** (Action, Legendary, `extra-play`)
> When a Fire attack by one of your Pokemon defeats a Pokemon, this card gains 1 stack.
> Fire attacks by your Pokemon deal 1% increased damage for each stack.
> This card ends when one of your Pokemon takes damage from a Water attack.
> This card ends when your active Pokemon enters water.
> This card ends when the map is completed.

> **Seed on Its Back** (Action, Legendary, `extra-play`)
> When the map is completed, each of your Pokemon heals.
> The heal is 5% of its max HP for each room that you cleared on this map.
> This card does not heal fainted Pokemon.

> **Into the Shell** (Room, Legendary, `extra-play`)
> This room has no wild Pokemon. Only your Pokemon can enter this room.
> Negative adjacency effects do not affect this room.
> While you are in this room, your active Pokemon heals 1 HP each second.
> Adjacency: none.

- Tail Flame counts a Pokemon only if a Fire attack defeats it. Burn is not an attack, so it does not count.
- The water of Shallow Pool ends Tail Flame.
- Seed on Its Back heals after the Gym. Thus it helps on the next map.
- Into the Shell counts as a cleared room for Seed on Its Back. Idea: the room is cleared when the player enters it.
- Into the Shell is an exception to the rule that a Legendary room has an adjacency effect.

## Open

- [Open] The effect of rain on Tail Flame. The text does not name rain, so rain does not end the card now.
- [Open] The rarity of Lost Pokemon and of Rescue.
- [Open] The Silver room and the Training room: 1% and 2%, or a fixed reward that the player can see.
- [Open] The place of a Lost Pokemon card or a Rescue card after it gives a Pokemon: the deck, or out of the deck.
- [Open] The ways to remove or replace cards during a run.
- [Open] The leader cards that get the signature tag.
- [Open] The region cards of the other regions, and how the player gets them.
