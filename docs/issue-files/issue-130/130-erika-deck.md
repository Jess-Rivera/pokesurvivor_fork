# 130: The map and the deck of Erika, loop 1 (talk 12)

Design talk between Jess and the AI agent on 2026-12-28 (Claude Code). This file holds the fourth leader deck of the room card method. It is not a spec, and no code uses it.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

Each number in this file is a placeholder.

## The map (Jess)

- The player becomes weak while Erika blooms. Her rooms grow while the player clears other rooms.
- The board is 7 x 6.
- The height map is one gentle hill. The top is +2, and smooth rings go down to 0. A few corners are -1. The map has no -2 cell.
- The hill has a random offset from the center of the board.
- Idea: the +2 cells are not on the edge of the board, so the hill goes down on each side.
- This is the first map that has a +2 cell.

An example that has the hill at the center:

```
-1   0   0   0   0   0  -1
 0   0  +1  +1  +1   0   0
 0  +1  +1  +2  +1  +1   0
 0  +1  +1  +2  +1  +1   0
 0   0  +1  +1  +1   0   0
-1   0   0   0   0   0  -1
```

| Owner of the room | Grass | Locals |
|---|---|---|
| Erika | 70% | 30% |
| Player (Idea) | 50% | 50% |

Pokemon for the two groups (Idea):

| Group | Common | Less common |
|---|---|---|
| Grass | Oddish, Bellsprout, Paras, Exeggcute | Gloom, Weepinbell, Tangela |
| Locals | Pidgey, Meowth, Growlithe, Vulpix | Grimer, Abra, Eevee, Porygon |

## The Class card: `Erika` (Jess)

The text of the card:

> **Erika** (Class, Unique)
> Grass attacks by your Pokemon have at least a 10% chance to put each Pokemon they hit to sleep.
> Enemy Pokemon of the opposite gender to your active Pokemon deal 20% less damage.
> Your Pokemon deal 20% reduced damage.
> When this card lowers the damage of an attack, the attacker heals 25% of the damage it dealt.

- The card is the calm of Erika. Each side deals less damage, and the attackers heal.
- The heal also applies to the enemy Pokemon that the card makes weaker.
- A Pokemon that has no gender ignores the second line.
- The wild Pokemon are enemies when the player has the card. Thus each wild Pokemon MUST have a gender or be genderless.
- The game already gives a gender to each Pokemon of the player (`js/systems/copies.js`). The three starters of Kanto are male in 7 of 8 rolls.

## The deck (Jess)

The first six rows are the base of each leader deck (`130-card-design.md`).

| Card | Type | Rarity | Copies |
|---|---|---|---|
| Blank room | Room | Common | 6 |
| Scry 1 | Action | Common | 2 |
| Draw 1 | Action | Common | 2 |
| 3 Elite Glooms | Room | Uncommon | 3 |
| Move a room | Action | Uncommon | 3 |
| Turn a room | Action | Uncommon | 3 |
| Overgrowth | Room | Rare | 4 |
| Garden Bloom | Room | Rare | 3 |
| Regrow | Room | Rare | 3 |
| 1 Strong Elite Victreebel | Room | Rare | 2 |
| Fertilize | Action | Rare | 2 |
| In this stage, no card can move, destroy or return your rooms | Response | Rare | 2 |
| Grassy Terrain | Room | Legendary | 3 |
| Erika | Class | Unique | 1 |
| Mega Drain | Action | Unique | 1 |
| **Total** | | | **40** |

### Overgrowth (Jess)

> **Overgrowth** (Room, Rare)
> Center: in this room, Grass and Poison attacks deal 5% increased damage. Each time another room is cleared, this value rises by 5%.
> Adjacency: in this room, wild Pokemon regenerate 1% of their max HP per second and drop 50% increased berries.
> Each time another room is cleared, this adjacency effect spreads to 1 cell next to it that does not have it.
> Each cell that has this effect and has nowhere to spread gains +1% regeneration per second instead.
> When this room is cleared, it does not grow again.

- The count starts when a side plays the card. A room that the player cleared before that time does not count.
- The +1% is a flat value: 1%, then 2%, then 3%.
- One Overgrowth spreads to one cell for each clear. If each cell spreads, the effect covers the 42 cells after about 4 clears.

### Garden Bloom (Jess)

> **Garden Bloom** (Room, Rare)
> Center: in this room, the active Pokemon of the player swaps to a random other Pokemon of the team every 15 seconds.

The adjacency is a roll from the pool of the rarity.

### Regrow (Jess)

> **Regrow** (Room, Rare)
> Adjacency: this room has Respawn 3.

- Idea: the center is a roll from the pool of the rarity.
- The last kill in a respawned room is a clear (`130-room-cards.md`, "Respawn"). Thus each respawn that the player clears also grows each Overgrowth.
- One Regrow that has 4 adjacency cells can give 12 more clears.

### Fertilize (Idea that Jess accepted)

> **Fertilize** (Action, Rare)
> Each Overgrowth that you own grows as if another room was cleared one time.

### Grassy Terrain (Idea that Jess accepted)

> **Grassy Terrain** (Room, Legendary)
> Center and adjacency: in this room, Grass attacks deal 30% more damage to grounded Pokemon.
> When a Pokemon faints, a flower grows where it fell. The first grounded Pokemon that touches the flower heals 5% of its max HP.

The definition of "grounded" is in `130-lt-surge-deck.md`.

### Mega Drain (Jess)

> **Mega Drain** (Action, Unique)
> Choose a room, or the Gym cell. You can choose the Gym cell before it is on the board.
> In that room, when your active Pokemon deals damage with an attack, it heals HP equal to 50% of that damage. This card cannot heal more than once every 10 seconds.
> This card is not discarded from your hand at the end of a card stage.

- The time limit is on the card, not on each Pokemon. Thus a swap does not give a second heal.
- When Erika calls the Gym, only the player gets one more card. Thus she can choose the Gym cell before it is on the board.

## Open

- [Open] The cell that Overgrowth selects when it spreads. A random cell and a choice of the owner are the two options.
- [Open] The good effect of the adjacency of Grassy Terrain.
- [Open] A sleep chance of 10% in a fight that has many hits. A playtest MUST show it.
- [Open] The points of the Class card (1 level or more) and its drop rate.
- [Open] The team of Erika on loop 1, and the genders of the team.
- [Open] The points of each card.
