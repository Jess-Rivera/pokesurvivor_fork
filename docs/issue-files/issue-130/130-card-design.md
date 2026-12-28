# 130: Card design (talks 10 to 14)

Design talks between Jess and the AI agent on 2026-12-27 and 2026-12-28 (Claude Code). Talk 10 started the card design again from zero. Talk 11 replaced the gauge with turns and passes. Thus an older card rule applies only if this file repeats it. If this file disagrees with `130-board-and-gym-call.md` or `130-room-cards.md` about cards or the card stage, this file wins. It is not a spec, and no code uses it.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

Each number in this file is a placeholder.

## The loop in short

```mermaid
flowchart LR
  A[Card stage: the two sides take turns] --> G{Gym on the board?}
  G -- no --> B[The timer starts to burn]
  B --> C[Clear rooms]
  C --> D{Timer empty?}
  D -- no --> C
  D -- yes --> A
  G -- yes --> L[Levels lock]
  L --> H[Go to the Gym while the wild level rises]
```

## The timer (Jess)

- A map has 3 card stages at most.
- The timer burns the full time that the player is in the map. It also burns while the player walks between rooms.
- When the timer is empty, the next card stage starts. After the levels lock, it raises the wild level (`130-board-and-gym-call.md`, "The Gym call"). The timer itself gives no energy and no cards. Cleared rooms change the energy (see "Energy (Jess, talk 15)").

This timer replaces the older ruling "A timer MUST NOT be a pressure" in `130-room-cards.md`.

Why the timer is a pressure (Idea): a slow player gets less XP and less loot before the leader plays again. Strong cards raise the level, so the rooms take longer. Distance costs time, so the layout of the rooms matters.

Ideas for the edge cases of the timer:

| Problem | Proposed rule |
|---|---|
| The timer ends during a fight | The fight ends first, then the card stage starts |
| The player cleared each room before the timer ends | The player can start the card stage early |
| Shops, level-up picks and menus | The timer stops |
| Slow teams, for example poison or tank teams | The burn time is long enough for a slow team |

## The card stage (Jess)

- Each side has a hand of 5 cards. A side draws one time for each card stage, up to 5 cards. A card that stays in the hand counts (talk 13). It gets no more cards, unless a card says so.
- The player has the first turn. Then the turns alternate.

A side does one of these things on its turn:

| Choice | Result |
|---|---|
| Play a card | The turn goes to the other side. An `extra-play` card can add to the turn. |
| Pass | The turns of this side end. It can then play only Response cards. The other side continues until it passes too. Then the card stage ends (talk 15). |
| Call the Gym | The caller puts the Gym on a cell. The other side gets one more card. Then the card stage ends and the levels lock. |

- If a side has no cards, the result is the same as for a pass.
- A pass takes the place of the turn. On one turn, a side cannot play a card and then pass.
- A side that passed MAY respond to each card of the other side.

### Energy (Jess, talk 15)

Each side pays energy to play a card. The energy of each side at the start of a card stage is the sum of its rows:

| Part | Player | Leader |
|---|---|---|
| Base | 3 | 10 |
| Number of the card stage | + 1, 2 or 3 | + 1, 2 or 3 |
| Each room that the player cleared since the last card stage | + 1 | - 1 |
| Each hard room among those rooms | + 1 more | No change |
| Energy that the side did not use in the last card stage | + all of it | + all of it |

- Each room counts as cleared, unless its card says a different thing. The cards of PokeCenter, Shop and PokeBox say that they do not count.
- A room that has Respawn gives no extra energy when the player clears it again.
- A room is hard when its difficulty is above a threshold. Each modifier or card that makes a room harder needs a difficulty rating.

An example that has 4 normal rooms cleared before each of the stages 2 and 3, and no banked energy:

| Card stage | Player | Leader |
|---|---|---|
| 1 | 4 | 11 |
| 2 | 9 | 8 |
| 3 | 10 | 9 |

First energy costs (Idea):

| Common | Uncommon | Rare | Legendary | Unique | Class |
|---|---|---|---|---|---|
| 1 | 2 | 3 | 5 | 6 | 8 |

- Idea: the timer lets an average player clear 3 or 4 rooms for each card stage, because the two sides are about equal there.
- Idea: Nurse Joy's Spare Bedroom also says that it does not count, because it has a PokeCenter.

### Extra plays (Jess)

- A turn has one card. A card that has the `extra-play` tag lets the side play more than one card on the turn.
- Each extra card on the turn has a higher cost multiplier than the one before it. The multiplier resets at the start of each turn.
- The rarity of a room card sets if it has the tag (see "Rarities (Jess)"). Some other cards MAY have it.

The steps of the multiplier have no ruling. This example uses x1, x2, x3 and so on (Idea):

| Cards on one turn | Cards of 10 points | Cards of 30 points |
|---|---|---|
| 1 | 10 | 30 |
| 2 | 30 | 90 |
| 3 | 60 | 180 |

### Points (Jess)

- A card has two costs: energy and points. The energy limits what a side can play now. The points of the player cards raise the level.
- The cards of the leader do not move the level (talk 15). The reason: a stronger deck made its own leader weaker.
- Each leader card still has points, for the player who gets a copy of it (Idea).
- A canceled card of the player still pays its points.
- A common card has the lowest points. The low points are the reason to play it.

### The Gym (Jess)

- Each side can call the Gym in each card stage.
- The game puts the Gym on a legal open cell if one of these conditions is true:
  1. Card stage 3 ends, and no side called the Gym.
  2. Only one legal cell remains. A cell that is too near to Start is not legal for the Gym (`130-board-and-gym-call.md`, "The Gym call").
- The player can call the Gym in card stage 1. The price is a weak team on the next map, so the call needs no extra rule.
- The Gym ends as soon as a side has no Pokemon that can fight (talk 12). For example, an attack makes the last Pokemon of the leader faint. The player wins, because the thorns of that Pokemon come after the attack.

Ideas for the Gym:

- When the game puts the Gym on the board, the levels lock at once, and no side gets a last card.
- The leader does not pay the price of an early call, because it has no next map. No rule stops the call, because an early call gives a weak path to the Gym. A playtest MUST show how frequently a leader makes the Gym call in card stage 1, and if that call feels cheap.

### Formats that Jess dropped (talk 11)

| Format | Why it is not in use |
|---|---|
| A shared gauge, as in the Digimon card game | The last play of the leader is almost free, because no side can use the overspend |
| The timer sets the number of cards in the hand | Jess said no |

## Card types (Jess)

| Type | Rule |
|---|---|
| Room | It has a 3x3 image. The center is the placed cell. The shaded cells around it get the adjacency effect. The owner turns it for free at the placement. |
| Action | A side plays it on its own turn |
| Response | A side plays it only in response to something, on its own turn or on the turn of the other side |
| Class | It gives a strong curseboon that changes the game until the player beats the leader |

- Each card goes to the discard pile, unless something says a different thing.
- At the end of the card stage, each side discards its hand, unless a card says a different thing.
- A deck has 40 cards at least and 60 cards at most.

### The base of a leader deck (Jess, talk 12)

The first half of a leader deck is the same base for each leader, except Sabrina (talk 13). The second half is custom for the leader.

| Card | Type | Rarity | Copies |
|---|---|---|---|
| Blank room | Room | Common | 6 |
| Scry 1 | Action | Common | 2 |
| Draw 1 | Action | Common | 2 |
| 3 Elites of the Pokemon of the leader | Room | Uncommon | 3 |
| Move a room | Action | Uncommon | 3 |
| Turn a room | Action | Uncommon | 3 |
| **Total** | | | **19** |

### Card text (Jess, talk 12)

- The text of a card MUST be as literal and as specific as possible. A card does only the things that its text says.
- The text MUST NOT imply a rule, and a reader MUST NOT have to infer one. The text of the card or the definition of a keyword gives each rule.
- Card text is short: one rule for each line, and no sentence that has many clauses.
- Card text uses four words for percents, as Path of Exile does. "Increased" and "reduced" percents add into one sum. Each "more" and each "less" percent multiplies the result on its own. The order is in `130-room-cards.md`, "ECS direction".
- An attack is a move that deals damage directly. Status moves, thorns, Burn, poison, lava and weather are not attacks (Jess, talk 14).
- "Your Pokemon" means only the Pokemon that you own. No side owns the wild Pokemon.

### Responses and priority (Jess)

- The model is the priority system of Magic: The Gathering. A side MAY respond to a response.
- From the second response in a chain, each response costs more than the one before it.
- A Response card needs the `self-respond` tag to respond to a play of its own side.
- Response cards that roll their effect from a pool have three kinds: cancel, redirect and protect. A designed card can have a different effect (talk 13).

Idea: the plays of a chain resolve from the last one to the first one, after the two sides pass.

## Room cards (Jess)

| Side | Center cell | Adjacency cells |
|---|---|---|
| Player | Room bonuses at full value, objects, buildings | Room bonuses at reduced value, setup effects, small {type} bonuses |
| Leader | Only bad effects | A small bad effect and a small good effect |

- A harder room gives better rewards. The rule applies to each room.
- A setup effect can prepare a card or a fight. For example, the next room on the cell gets a stronger center, or the enemies in the room start at less HP.
- When a room moves, or when it leaves the board, its adjacency effects go with it.
- When the player clears a room, its adjacency effects stay on the board (talk 12).
- The Gym cell is immune to adjacency effects, unless the text of a card says a different thing. Such a card is probably Unique or Legendary (talk 12).
- Common room cards may be only a blank room: no bonus and no footprint. The reason is that the first drafts (5% and 20%) were much too strong, and Jess had about 1% in mind.
- Later pass: if a cell has several setup effects, they merge into one very large boon.

Idea: the bad effects of a leader center make the room harder, not poorer. Thus a cut of XP or of currency does not fit there.

### Rarities (Jess)

| Rarity | `extra-play` | Adjacency | Center modifier | Adjacency modifier | Source of the modifiers |
|---|---|---|---|---|---|
| Common | Never | No | 0 to 1%, neutral, or none | None | Not given |
| Uncommon | Almost never | No | 1 to 2% | None | A roll from a pool |
| Rare | About 50% of the cards | Yes | 2 to 3% | 1 to 2% | A roll from a pool |
| Legendary | Always | Yes | 3 to 4% | 2 to 3% | A roll from a pool that also has special modifiers |
| Unique | Always | Yes | 4 to 5% | 3 to 4% | A custom design, no roll |

- The table is for room cards.
- A deck MUST NOT have more than one copy of a Unique card.
- A footprint is a shape that fits in the 3x3 grid of the card. Its size does not grow with the rarity.
- A modifier applies only in its room. Jess dropped the idea that a clear copies the modifiers of the room to the run.
- Rooms are not the only source of bonuses. Cell bonuses and items give bonuses too.

Ideas for the modifiers:

- Bonuses to the same stat add together. They do not multiply.
- "Neutral" means that the effect does not help one side more than the other side.

First points for each rarity (Idea). The total is the center plus 4 adjacency cells, at the middle of each range:

| Rarity | Total of the modifiers | Points |
|---|---|---|
| Common | 0.5% | 5 |
| Uncommon | 1.5% | 10 |
| Rare | 8.5% | 30 |
| Legendary | 13.5% | 50 |
| Unique | 18.5% | 75 |

### Pools of the room cards (Jess)

| Rarity | Function | Pool |
|---|---|---|
| Common | Helps on this map | Blank, Silver, berries |
| Uncommon | Adds variety | XP, PokeCoin, item drops, a small chest, buildings (Move Trainer, PokeCenter, PokeBox) |
| Rare | The room does something | A large chest, an Elite, small patches that boost a type (for example a lava puddle), buildings that have a modifier. The payouts of the center and the adjacency stay. |
| Legendary | The rules of the room change | Field effects, evolution changes, card drops |
| Unique | One custom rule | No pool |

- A new Pokemon comes only from a Lost or a Rescue room card. The player cannot catch a wild Pokemon in a normal room.
- The percentages apply to payouts, for example XP, Silver, PokeCoin and item drops. A room card MUST NOT change move speed or dodge. This limit is only for room cards (Jess, talk 12).
- A room MAY change the combat, but the change MUST be large and easy to see. A field effect is the main example.
- Evolution changes: each wild Pokemon in the room evolves one stage if it can, or the inverse. The effect does not apply to the team of the player.

Field effects from the mainline games (Idea):

| Leader | Field effect |
|---|---|
| Brock | Sandstorm |
| Misty | Rain |
| Lt. Surge | Electric Terrain |
| Erika | Grassy Terrain |
| Koga | Toxic Spikes |
| Sabrina | Trick Room |
| Blaine | Sun |

A pattern for each field effect (Idea): keep the mainline effect, then add one effect that the player can see. Electric Terrain in `130-lt-surge-deck.md` is the first example.

More legendary rooms (Idea):

- The wild Pokemon are the same species as the team of the player.
- All waves come at the same time, and the payout doubles.
- The room has one species only, and the chance of a shiny is much higher.

## Action cards (Jess)

| Kind | Examples |
|---|---|
| Hand and deck | Scry, draw, mill |
| Board | Move a room (one card for each direction), destroy a room, return a room to the hand |
| Setup on a cell | The room played here is 1.5x. The room played here is 0.6x. |
| Setup on a card | Your next room costs 0.5x. You may pay 3x the cost of the next room to play two copies of it. |
| Team | Heals, buffs, immunities |
| Rules | Your next draw comes from your discard pile |

More examples (Idea):

- Hand and deck: discard 1 to draw 2. Look at the hand of the leader and discard one card. Keep your hand at the end of this stage.
- Board: swap two rooms that touch. Turn a room that is on the board.
- Setup: adjacency effects count twice on this cell. The next room here cannot move. Your next room has all 8 adjacency cells.
- Team: revive a fainted Pokemon at low HP.
- Rules: the leader cannot respond to your next card. The cost of responses does not rise in this stage.

### Rarities of the Action cards

First pass from the agent. Jess moved one card to rare and did not change the other cards.

| Rarity | Cards |
|---|---|
| Common | Scry 1, a small heal |
| Uncommon | Move a room one cell, turn a room, discard 1 to draw 2 |
| Rare | Return a room to the hand. Your next room is 1.5x. Revive a fainted Pokemon. Look at the hand of the leader and discard one card (Jess). |
| Legendary | Destroy a room, play two copies of your next room |
| Unique | A custom design |

### Rarities of the Response cards

Jess: a Response card is rare, legendary or unique. No common or uncommon Response card exists.

First cards (Idea):

| Rarity | Cancel | Redirect | Protect |
|---|---|---|---|
| Rare | Cancel an Action card, or cancel a room card (two different cards) | Turn the room that the other side played, or move it one cell | In this stage, no card can move, destroy or return one of your rooms |
| Legendary | Cancel any card except a Class card | Select a new target for the Action card of the other side | In this stage, no card can affect your hand or your rooms |
| Unique | A custom design | A custom design | A custom design |

## Class cards (Jess)

- All Class cards are Unique.
- A Class card does not have the `extra-play` tag. It is the one exception to the rule that each Unique card has the tag.

- After a side plays a Class card, each other Class card in its deck is dead. A dead card stays in the deck and a side can draw it, but it has no effect and no value.
- A Class card MUST NOT be canceled.
- A Class card costs the points of 1 level or more.
- Each leader has a signature Class card. It is in the deck of the leader as each other card is, so the leader draws it at a random time.
- The signature card MAY be an ultra rare drop when the player beats the leader. Thus it must work for the two sides.

### Trainer classes (Jess)

| Class | Effect |
|---|---|
| Hiker | Your second room card each turn is free. You cannot read room effects. |
| Gambler | The rotation of the rooms that you play is random. Silver and PokeCoin earnings are 1.5x. |
| Collector | Cards that place chests cost half. Cards that do not place chests cost 1.5x. |
| Ace Trainer | Leader rooms pay 1.25x. Your rooms pay 0.6x. |
| {Type} trainer | The super effective attacks of your {type} Pokemon are 20% more effective. All Pokemon on your team get the weaknesses of {type}. Pokemon that already are {type} take 20% more damage from the attacks that they are weak against. |
| Psychic | You can see the hand of the leader. Your maximum hand size is halved. |
| Ruin Maniac | Your played cards stay in your hand. You do not discard, and you have no discard pile. The second time that you play a card on this map, it goes to the Buried pile after it resolves. If an effect makes you discard a card, the card goes to the Buried pile. You have no maximum hand size. |
| Questionable Nurse | At the end of the card stage, you may spend HP from one Pokemon to revive another Pokemon at the same HP |

### Leader signatures

- Jess (talk 12): the signature Class card of each of the eight leaders has the name of the leader. The card is who the leader is.
- The effects of `Brock`, `Misty`, `Lt. Surge`, `Erika`, `Koga`, `Sabrina`, `Blaine` and `Giovanni` are rulings from Jess.

| Leader | Effect |
|---|---|
| Brock | Your Pokemon have *thorns: 1.0x*. Attacks by your Pokemon cannot reduce a Pokemon's HP below 1. (The full text is in `130-brock-deck.md`.) |
| Misty | Faster moves for your Pokemon and for the wild Pokemon, more damage to your Pokemon, and a slow for each Pokemon that is not Water. (The full text is in `130-misty-deck.md`.) |
| Lt. Surge | A 25% chance to paralyze for each Electric attack, more damage for your Electric Pokemon, and slower Pokemon. (The full text is in `130-lt-surge-deck.md`.) |
| Erika | A chance of sleep for each Grass attack, less damage for each side, and a heal for each attack that the card makes weaker. (The full text is in `130-erika-deck.md`.) |
| Koga | Poison attacks always poison, all attacks deal 1 damage, Self-Destruct, and Teleport in place of the dodge. (The full text is in `130-koga-deck.md`.) |
| Sabrina | Face-up decks and hands, a bury in place of a discard, and a save at 1 HP for the active Psychic Pokemon. (The full text is in `130-sabrina-deck.md`.) |
| Blaine | The Fire type for your Pokemon, a constant Burn on your active Pokemon, a heal from its Fire damage, and Burns that stack. (The full text is in `130-blaine-deck.md`.) |
| Giovanni | Damage stacks for each kill, random Silver and PokeCoin, a swap only after a kill, and a penalty for missing badges. (The full text is in `130-giovanni-deck.md`.) |

## Open

- [Open] Three card stages, or all cards at the start of the map (Jess asked in talk 13). The agent proposed to keep three and to test the pace in a prototype that has fights. Jess did not rule on it.
- [Open] The burn time of the timer.
- [Open] The energy cost of each card, the difficulty ratings and the threshold of a hard room.
- [Open] How the points of the player cards change the level of the map.
- [Open] The cost of an extra play and of a second response in a chain: energy, points or the two. The old rules used points only.
- [Open] The energy of a canceled card: the side loses it or keeps it.
- [Open] The shape of the footprint on each card. Turn a room has no effect on a shape that is the same on each side, for example a Plus.
- [Open] The change in level for one card stage. In a paper test against Brock, two full hands changed the level by less than 0.2.
- [Open] The steps of the cost multiplier for extra plays.
- [Open] The points of a Class card that the player plays. A Class card of the leader does not move the level (talk 15).
- [Open] What a rare or legendary room gives to its neighbors: only the payout, or the patches and the field effects too. Jess: this belongs to the design of each card.
- [Open] The points of a building. A PokeCenter has no fight, so it is a heal that uses almost no time.
- [Open] The points of each rarity. The table in "Rarities (Jess)" is an idea.
- Each of the 8 leaders has a first deck, in its `130-<leader>-deck.md` file. The starting collection of the player is in `130-player-deck.md`.
- [Open] The leader cards that get the signature tag. Only a tagged card can drop as a permanent card (talk 15).
- [Open] The rarity of the Lost and Rescue room cards.
