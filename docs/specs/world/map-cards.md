# Map cards: the player and the Gym Leader make each map with cards

- **Role:** The one spec for the rules of the map-card system. The build is #264, a part of #268 (the ECS rewrite). No code uses these rules yet.
- **Owns:** The map flow, the timer, the levels, the board, heights and cell bonuses. It also owns cards, energy, Patience, the Gym call, and the collection of the player.
- **Does not own:** The inside of a room (tiles, ground levels, walls): docs/specs/world/rooms.md. The cards and the map of each leader (see "Leader decks"). Combat rules: docs/specs/moves/combat-rules.md. The decisions of the leader AI: docs/specs/gyms/leader-ai.md. The ECS rulings, the new fight rules, saves and game modes are in `docs/issue-files/issue-130/130-room-cards.md`. They stay there until each one gets a spec.
- **Source:** The #130 design talks and the decisions of 2026-12-27 and 2026-12-28. The talk files are history now.
- **Last reconciled:** 2026-12-28.

## How to read the tags

- Each rule is `[Approved]`, unless its line, its table or its section has a different tag.
- `[Proposed]` is an idea of the agent that Jess did not rule on.
- `[Open]` is a question that has no answer. The section "Open questions" lists them.
- Each number is a placeholder for tuning, except the level targets.
- In this spec and on the text of a card, "card" always means a Map Card. The upgrade that the player picks at a level-up is a Level-Up Choice.
- Jess approved the terms (#267). They are in docs/specs/world/glossary.md.

## 1. Map flow

```mermaid
flowchart LR
  S[Fight in Start] --> A[Card Phase 1, 2 or 3]
  A --> G{Gym on the board?}
  G -- no --> B[Fight Phase: the timer raises the map level]
  B --> D{Was it Fight Phase 3?}
  D -- no --> A
  D -- yes --> F[The game places the Gym]
  G -- yes --> L[Level Lock]
  F --> L
  L --> H[Go to the Gym while the wild level rises]
```

1. The map starts with a fight in Start.
2. A map has 3 Card Phases at most. A Fight Phase follows each one.
3. In a Card Phase, the two sides play cards. In a Fight Phase, the player explores rooms and clears them.
4. A side can call the Gym in each Card Phase. If no side does, the game places the Gym at the end of Fight Phase 3.
5. When the Gym is on the board and the Card Phase ends, the Level Lock starts. The leader level and the player level do not change after it. No more Card Phases follow.
6. The player goes to the Gym and fights the leader.

A run has one loop. It ends after the last boss of the region.

## 2. The timer

- The timer burns the full time that the player is in the map. It also burns while the player walks between rooms.
- The timer raises the map level while it burns.
- When the timer is empty, the Fight Phase ends and the next Card Phase starts.
- A walk uphill can burn the timer faster (section 5).
- The timer itself gives no energy and no cards.
- After the Level Lock, the timer continues. Each time it is empty, the wild level rises by 1 and the timer starts again.

`[Proposed]` rules for the edge cases:

| Case | Rule |
|---|---|
| The player is in the first fight in Start | The timer does not burn |
| The timer ends during a fight | The fight ends first, then the Card Phase starts |
| The player cleared each room before the timer ends | The player can start the Card Phase early |
| A shop, a Level-Up Choice or a menu is open | The timer stops |
| The team is slow, for example a poison team | The burn time is long enough for a slow team |

## 3. Levels

| Level | Before the Level Lock | After the Level Lock |
|---|---|---|
| Map level | Starts at the base level of the map. The timer raises it. | Has no more use |
| Wild level | The map level | Rises by 1 each time the timer is empty |
| Leader level | The map level, changed by Patience | Does not change |
| Player level | Only the XP that the player earns | Does not change. The game banks the XP. |

- The map level gets to the target level of the leader at the end of Fight Phase 3.
- The game pays the banked XP when the player beats the Gym.
- All the Pokemon of a leader have one level, as the team of the player does.
- A bad Level Lock gets no special help. It is part of the game.

| Gym | Leader | Base level | Target level |
|---|---|---|---|
| 1 | Brock | 1 | 14 |
| 2 | Misty | 13 | 21 |
| 3 | Lt. Surge | `[Open]` | 24 |
| 4 | Erika | `[Open]` | 29 |
| 5 | Koga | `[Open]` | 43 |
| 6 | Sabrina | `[Open]` | 43 |
| 7 | Blaine | `[Open]` | 47 |
| 8 | Giovanni | `[Open]` | 50 |

- The target is the highest level of that leader in the source game. The agent gave the levels from memory. A check against a source MUST come before the numbers go into the game.
- The player is at about level 50 at Gym 8. The large climb on the map of Koga stays.
- The number of enemies controls the XP of each map. The XP rate gets its tuning after the fights are fun.

### Negative XP

- An XP total below 0 takes XP from the player. It can lower the level of the team.
- When the team loses a level, it loses the last Level-Up Choice that the player took.
- When the player gets the lost level again, the player gets a new Level-Up Choice.

### Patience

Each map has a Patience score. The game compares it with all the energy that the player spent on that map.

| Energy that the player spent | Leader level |
|---|---|
| Below the band near Patience | Lower than the map level |
| In the band | The map level |
| Above the band | Higher than the map level |

- Patience grows with each Card Phase. If it did not, an early Gym call would always give a weak leader.
- The wild level ignores Patience.
- The energy that the leader spends does not change a level.
- `[Proposed]` First numbers for Brock: Patience is about 5, 14 and 24 in Card Phases 1, 2 and 3. The band is 4 energy to each side. Outside the band, each 4 energy change the leader by 1 level.

## 4. The board

- The board is a grid of cells that has an edge. A cell holds one room at most.
- The position of Start MUST be random for each map.
- The player MUST NOT cross an empty cell.
- A room and an empty cell each keep the adjacency effects that land on them (section 8).

| Map | Board | Heights |
|---|---|---|
| Brock | 5 x 5 | Hills |
| Misty | 5 x 7 | A slope from +1 to -2 |
| Lt. Surge | 6 x 6 | Flat, with trenches of -2 cells |
| Erika | 7 x 6 | One hill that has a +2 top |
| Koga | 8 x 7 | Sharp and broken |
| Sabrina | 10 x 10 | Each cell is 0 |
| Blaine | 9 x 9 | A crater |
| Giovanni | 6 x 6 | Each cell is -1 |

### Where a room can go

- "Next to" means that two cells share a side or touch at a corner. Thus a cell has 8 neighbors at most.
- A side MAY put a room card on an empty cell only if the new room can link to a room that connects to Start.
- If no neighbor has a free link, the cell is illegal.
- An island is a room that does not connect to Start. A side MUST NOT use an island to place a room.
- A card that has the `island` tag MAY go on any empty cell.
- When a link connects an island to the map, the island becomes a normal room.
- A card that moves a room MAY make that room an island.
- No card can disconnect the Gym, or the room that the player is in, from Start. The rule applies to each card that moves, destroys or returns a room.
- Only an extremely rare card MAY replace a room that is on the board.
- Exception: on the map of Sabrina, portals link the cells, and rooms cannot touch. Her deck file has the rules.

### Links

A link is a corridor between two rooms that are next to each other. A diagonal link crosses the shared corner of the two cells.

- A room has 4 links at most. The limit also applies to Start and to the Gym.
- The game makes the links when a side places the room. The new room links to each neighbor that has a free link.
- Two corridors MUST NOT cross. A diagonal link that exists blocks the other diagonal link at the same corner.
- If the new room can link to more than 4 neighbors, the game rolls up to 3 random sets of links. The owner turns through the sets and selects one before the placement.
- The sets of a cell stay the same until the board changes. Each set has a link to a room that connects to Start, unless the card has the `island` tag.
- When a card moves a room, the room loses its links. Then it gets new links as a new room does.

Example: C has two links to other rooms before this order starts.

```
A  B
C  D
```

| Placed | New links | Why the other links do not exist |
|---|---|---|
| B | B to C | |
| A | A to C, A to B | |
| D | D to B, if B has a free link | C has 4 links. The link from D to A would cross the link from B to C. |

### Rooms and doors

- When the player goes into a room that the player did not clear before, the Door Lock MUST start: all doors of the room close. They MUST open after the last wave.
- A room is cleared when its last enemy faints.
- A safe room is a room that has a building: a Move Trainer, a TR Shop, a PokeCenter or a Pokebox Terminal. It has no fight and no Door Lock.
- A PokeCenter heals one time only, unless its card says a different thing.
- A Pokebox Terminal works one time only. A deck MUST NOT have more than one Pokebox Terminal card.
- An early room has about 8 to 10 enemies. Some rooms are larger than the screen, but not many screens large.

First enemy counts:

| Room | Early maps | Late maps | Waves |
|---|---|---|---|
| Fits on the screen | 8 to 10 | 10 to 12 | 2 |
| Larger than the screen | 10 to 14 | 14 to 18 | 2 or 3 |

- The biome of the map sets its wild Pokemon. In a leader room, 70% are from the group of the leader and 30% are locals. The map of Giovanni has a different split.
- In a room of the player, the split on the map of Brock is 50% and 50%. `[Proposed]` The other maps use the same split.

### Respawn

- Respawn has two states: Respawn N and Respawn Infinite.
- The default of each room is Respawn 0. A card or a cell bonus can give a different value.
- Respawn N lets a room respawn N times. Each more source adds to N.
- Respawn Infinite wins over each N.
- Only leader cards and cell bonuses MAY give Respawn.
- The room gets its enemies again when the player leaves it.
- Each respawn adds 1 enemy level in that room.
- A respawned room MUST NOT have a Door Lock. The player MAY walk across it and not clear it.
- The enemies of a respawned room chase the player out of the room and through doors.
- The last kill counts as a clear, inside or outside the room.

## 5. Heights

- Each cell has a height from -2 to +2. Heights and cell bonuses are two separate layers.
- The height map MUST be random. It comes from a noise field, and each leader has weights that change the field.
- The first map that has a +2 cell is the map of Erika.
- The height of the cell of the card sets the strength and the reach of the card. The height of the cell where an effect lands does not matter.

| Height | Each number on the card | Reach |
|---|---|---|
| +2 | x1.2 | The footprint and 2 spill cells |
| +1 | x1.1 | The footprint and 1 spill cell |
| 0 | x1 | The footprint |
| -1 | x0.8 | The footprint without 1 random adjacency cell |
| -2 | x0.6 | Sealed cell: only the cell of the card |

- If an effect has no number, the height changes only its reach.
- A -2 cell is a sealed cell. No adjacency effect goes in or out, unless the text of a card says a different thing.
- The player MUST see each random result before the placement. `[Proposed]` The game rolls these results when it makes the map.

### Spill

Spill moves the adjacency effect of a card to more cells, as water does.

1. Spill starts from the adjacency cells of the footprint. The spill cells are one pool for the full card.
2. Spill goes in the direction of the nearest 0 that it can get to downhill. If it cannot get to a 0, it goes to the lowest cell that it can get to.
3. Each step MUST be a real drop. Spill that has no lower cell is lost.
4. If two low points are equal, the result is random.
5. Spill MUST NOT go below 0, and it MUST NOT jump over a cell.

Example: a Plus on a +2 cell. C is the card, A is an adjacency cell, and s is a spill cell.

```
Heights   +1  +1  +2  C  +2  +1   0
Result     .   .   A  C   A   s   s
```

### Movement between heights

Each room has its own shape. A corridor crosses the border or the corner between two cells. The table applies to each corridor.

| Height difference | Corridor | Timer uphill | Timer downhill |
|---|---|---|---|
| 0 | Flat | 1x | 1x |
| 1 | A slope that has no ledges | 1x | 1x |
| 2 | A slope that has a few lines of ledges | 1.5x | 1x |
| 3 or 4 | A slope that has many lines of ledges | 3x | 1x |

- The player can cross a ledge in the downhill direction only, with a jump.
- Each line of ledges has a gap. The gaps alternate, so the walk down is straight and the walk up is a zigzag.
- No height difference stops the player.

## 6. Cell bonuses

- About 5% to 15% of the cells SHOULD have a bonus.
- A bonus cell MUST be 3 steps or more from Start. A diagonal counts as 1 step, as for the Gym (section 9).
- The player MUST see each bonus from the start of the map.
- A bonus MUST fire one time only. If it cannot work in the room, it is lost.
- No bonus is for the Gym.
- A bonus cell MUST be one of two kinds:

| Kind | What the cell shows | Who gets it |
|---|---|---|
| `onPlace` | Two halves: `byPlayer` and `byLeader` | The side that puts a card on the cell gets its half |
| `onClear` | One curseboon: a boon and a curse together | The player gets the two parts after the clear |

- A {type} bonus applies only until the first clear of that room.
- The PokeCoin boon pays 20% of the PokeCoins that the room paid. It pays after the clear.

Jess accepted the lists as a first pass. `(P)` marks an entry that is `[Proposed]`. A row does not make a pair.

| `byPlayer` | `byLeader` |
|---|---|
| Extra small chests | {type} bonus for the wild Pokemon |
| 1 more large chest | 1 more respawn |
| {type} bonus for the Pokemon of the player | An environmental hazard |
| Small heal on the first entry (very rare) | An Elite joins the room (P) |
| Silver costs are 10% lower | The adjacency effects of the card are 50% stronger (P) |
| The card costs half of its energy (P) | The leader draws 1 extra card in the next Card Phase (P) |

| Boon (`onClear`) | Curse (`onClear`) |
|---|---|
| 20% more PokeCoins | Silver costs are 10% higher (P) |
| Small heal | The leader gets 1 more energy in the next Card Phase |
| Large heal (P) | The leader gets 2 more energy in the next Card Phase |
| Large chest (P) | The next card of the player costs double energy (P) |
| The player draws 1 extra card in the next Card Phase (P) | The leader draws 1 extra card in the next Card Phase (P) |
| A copy of the card goes in the hand of the player (P) | A room next to this room respawns one time (P) |
| A random card from the discard pile of the leader goes to its Buried pile (P) | The leader plays a free extra card in the next Card Phase (P) |

## 7. The Card Phase

- Each side draws up to 5 cards at the start of a Card Phase. A card that stayed in the hand counts. A side draws no more cards, unless a card says so.
- The player has the first turn. Then the turns alternate.
- A side does one of these things on its turn:

| Choice | Result |
|---|---|
| Play a card | The turn goes to the other side, unless an `extra-play` card adds to the turn |
| Pass | The turns of this side end. It can then play only Response cards. |
| Call the Gym | Section 9 |

- If a side has no cards, the result is the same as for a pass.
- A pass takes the place of the turn. On one turn, a side cannot play a card and then pass.
- After one side passes, the other side continues until it passes too. Then the Card Phase ends.
- At the end of the Card Phase, each side discards its hand, unless a card says a different thing.

### Energy

Energy is the only cost of a card. The energy of a side at the start of a Card Phase is the sum of its rows:

| Part | Player | Leader |
|---|---|---|
| Base | 3 | 10 |
| Number of the Card Phase | +1, +2 or +3 | +1, +2 or +3 |
| Each room that the player cleared since the last Card Phase | +1 | -1 |
| Each hard room among those rooms | +1 more | No change |
| Energy that the side did not use in the last Card Phase | All of it | All of it |

- Each room counts as cleared, unless its card says a different thing. The cards of PokeCenter, TR Shop, Pokebox Terminal and Move Trainer say that they do not count.
- After the last Card Phase of a map, the unused energy is lost. It does not go to the next map.
- A respawned room gives no energy when the player clears it again.
- A room is hard when its difficulty is above a threshold. Each modifier or card that makes a room harder needs a difficulty rating.
- The player always sees the energy of the leader. The number changes each time that the player clears a room.

An example that has no unused energy. The player clears Start, and then 4 normal rooms in each Fight Phase:

| Card Phase | Player | Leader |
|---|---|---|
| 1 | 5 | 10 |
| 2 | 9 | 8 |
| 3 | 10 | 9 |

First energy costs `[Proposed]`:

| Common | Uncommon | Rare | Legendary | Unique | Class |
|---|---|---|---|---|---|
| 1 | 2 | 3 | 5 | 6 | 8 |

### Extra plays

- A turn has one card. A card that has the `extra-play` tag lets the side play more than one card on the turn.
- Each extra card costs its normal energy.

### Responses

- The model is the priority system of Magic: The Gathering. A side MAY respond to a response, and it MAY respond to a Gym call.
- A side that passed MAY respond to each card of the other side.
- A Response card needs the `self-respond` tag to respond to a play of its own side.
- From the second response in a chain, each response costs 1 more energy than the one before it.
- The owner of a canceled card loses the energy of that card.
- A side gets a prompt only when it has a Response card that can act.
- `[Proposed]` A play is the card and its cell together, so each play has one response window.
- `[Proposed]` After the two sides pass, the plays of a chain resolve from the last one to the first one.

## 8. Cards

| Type | Rule |
|---|---|
| Room | It has a 3x3 image, the footprint. It puts a room on an empty cell. |
| Action | A side plays it on its own turn |
| Response | A side plays it only in response to something, on the turn of either side |
| Class | It gives a strong curseboon that changes the game until the player beats the leader |

- A deck MUST have 40 to 60 cards.
- A deck MUST NOT have more than one copy of a Unique card.
- Each card goes to the discard pile, unless something says a different thing.
- A rare or special room card MAY go to the Buried pile.
- When the draw pile of a side is empty, the side shuffles its discard pile into a new draw pile.
- After each map, all cards go back to the deck of their owner. The cards in the Buried pile go back too.

### Card text

- The text MUST be literal and specific. A card does only the things that its text says.
- The text of the card or the definition of a keyword gives each rule. A reader MUST NOT have to infer one.
- Card text is short: one rule for each line.
- "Increased" and "reduced" percents add into one sum. Each "more" and each "less" percent multiplies the result on its own.
- An attack is a move that deals damage directly. Status moves, thorns, Burn, poison, lava and weather are not attacks.
- "Your Pokemon" means only the Pokemon that you own. No side owns the wild Pokemon.

### Footprints

- The center is the cell of the card. The shaded cells around it are the adjacency cells.
- The owner turns the footprint for free at the placement.
- An adjacency effect on an empty cell stays there. It applies to each room that a card puts on that cell later.
- When a room moves or leaves the board, its adjacency effects go with it.
- When the player clears a room, its adjacency effects stay on the board.
- The Gym cell is immune to adjacency effects, unless the text of a card says a different thing.
- The size of a footprint does not grow with the rarity.

| Side | Center | Adjacency cells |
|---|---|---|
| Player | Room bonuses at full value, objects, buildings | Room bonuses at reduced value, setup effects, small {type} bonuses |
| Leader | Only bad effects | A small bad effect and a small good effect |

- A setup effect prepares a card or a fight. For example, the enemies in the room start at less HP.
- A harder room gives better rewards. The rule applies to each room.
- `[Proposed]` The bad effects of a leader center make the room harder, not poorer.

### Rarities of the room cards

| Rarity | `extra-play` | Adjacency | Center modifier | Adjacency modifier | Source of the modifiers |
|---|---|---|---|---|---|
| Common | Never | No | 0 to 1%, neutral, or none | None | Not given |
| Uncommon | Almost never | No | 1 to 2% | None | A roll from a pool |
| Rare | About 50% of the cards | Yes | 2 to 3% | 1 to 2% | A roll from a pool |
| Legendary | Always | Yes | 3 to 4% | 2 to 3% | A roll from a pool that has special modifiers |
| Unique | Always | Yes | 4 to 5% | 3 to 4% | A custom design, no roll |

| Rarity | Function | Pool |
|---|---|---|
| Common | Helps on this map | Base room, Silver, berries |
| Uncommon | Adds variety | XP, PokeCoin, item drops, a small chest, buildings |
| Rare | The room does something | A large chest, an Elite, small patches that boost a type, buildings that have a modifier |
| Legendary | The rules of the room change | Field effects, evolution changes, card drops |
| Unique | One custom rule | No pool |

- A modifier applies only in its room.
- The percentages apply to payouts, for example XP, Silver, PokeCoin and item drops.
- A room card MUST NOT change move speed or dodge. The limit is only for room cards.
- A room MAY change the combat, but the change MUST be large and easy to see.
- Evolution changes: each wild Pokemon in the room evolves one Evolution Stage if it can, or the inverse. The team of the player does not change.
- A new Pokemon comes only from a Lost Pokemon or a Rescue room card.

### Action and Response cards

| Kind of Action card | Examples |
|---|---|
| Hand and deck | Scry, draw, mill |
| Board | Move a room, destroy a room, return a room to the hand |
| Setup on a cell | The room played here is 1.5x |
| Setup on a card | Your next room costs 0.5x |
| Team | Heals, buffs, immunities |
| Rules | Your next draw comes from your discard pile |

- A Response card is rare, legendary or unique. No common or uncommon Response card exists.
- A Response card that rolls its effect has one of three kinds: cancel, redirect or protect. A designed card can have a different effect.

### Class cards

- All Class cards are Unique. They do not have the `extra-play` tag, as an exception.
- After a side plays a Class card, each other Class card in its deck is dead. A side can draw a dead card, but it has no effect.
- A Class card MUST NOT be canceled.
- Each leader has a signature Class card that has the name of the leader. The leader draws it at a random time.
- The signature card MAY be an ultra rare drop. Thus it must work for the two sides.

| Trainer class | Effect |
|---|---|
| Hiker | Your second room card each turn is free. You cannot read room effects. |
| Gambler | The rotation of the rooms that you play is random. Silver and PokeCoin earnings are 1.5x. |
| Collector | Cards that place chests cost half. Cards that do not place chests cost 1.5x. |
| Ace Trainer | Leader rooms pay 1.25x. Your rooms pay 0.6x. |
| {Type} trainer | The super effective attacks of your {type} Pokemon are 20% more effective. All Pokemon on your team get the weaknesses of {type}. Pokemon that already are {type} take 20% more damage from the attacks that they are weak against. |
| Psychic | You can see the hand of the leader. Your maximum hand size is halved. |
| Ruin Maniac | Your played cards stay in your hand. You do not discard, and you have no discard pile. The second time that you play a card on this map, it goes to the Buried pile after it resolves. If an effect makes you discard a card, the card goes to the Buried pile. You have no maximum hand size. |
| Questionable Nurse | At the end of the Card Phase, you may spend HP from one Pokemon to revive another Pokemon at the same HP. |

## 9. The Gym

- The Gym is not a card. Each side can call it on its turn, in each Card Phase, in place of a card.
- The side that calls the Gym selects its cell. The Gym shows on the board at once.
- The other side gets one more card. Then the Card Phase ends and the Level Lock starts.
- The game puts the Gym on a legal cell in two cases:
  1. The timer of Fight Phase 3 ends, and no side called the Gym.
  2. Only one legal cell remains. The game checks the number of legal cells after each placement.
- A placement that lowers the number of legal cells from 2 or more to 0 is illegal.
- `[Proposed]` When the game places the Gym, the Level Lock starts at once, and no side gets one more card.
- No card can move the Gym.
- The Gym ends as soon as a side has no Pokemon that can fight.
- An early call has no extra rule. The price for the player is a weak team on the next map.

A cell is legal for the Gym when the three rules are true:

1. The cell is empty.
2. The cell is outside the ban distance. The banned area is a square around Start, and a diagonal counts as 1 step.
3. A path of empty cells can link the cell to a room that connects to Start and has a free link.

| Map | Board | Ban distance |
|---|---|---|
| Brock | 5 x 5 | 2 |
| Misty | 5 x 7 | 3 |
| Lt. Surge, Giovanni | 6 x 6 | 3 |
| Erika | 7 x 6 | 3 |
| Koga | 8 x 7 | 3 |
| Blaine | 9 x 9 | 3 |
| Sabrina | 10 x 10 | 3 portal jumps |

- The ban distance is 2 on a 5 x 5 board and 3 on each larger board.
- Start MUST NOT be on a cell that bans the full board. An example is the center cell of the map of Brock.

### Empty rooms

The Gym does not have to be next to a room. If it is not, the game fills the path between the map and the Gym with empty rooms.

- An empty room has no fight, no reward and no effect. It costs only the time of the walk.
- An empty room is not a base room. A base room has a fight.
- Empty rooms also connect the Gym on the map of Sabrina. `[Proposed]` There, the path uses the portals.
- The path is the shortest one. If two paths are equal, the result is random.

## 10. Leader decks

- The first half of a leader deck is the same base for each leader. The second half is custom.
- Sabrina does not use the base. Giovanni has Rocket Hideout in place of the base room. Brock has more copies of two base cards.

| Card of the base | Type | Rarity | Copies |
|---|---|---|---|
| Base room | Room | Common | 6 |
| Scry 1 | Action | Common | 2 |
| Draw 1 | Action | Common | 2 |
| 3 Elites of the Pokemon of the leader | Room | Uncommon | 3 |
| Move a room | Action | Uncommon | 3 |
| Turn a room | Action | Uncommon | 3 |
| **Total** | | | **19** |

Each leader has a first deck of 40 cards. The files are in `docs/issue-files/issue-130/`, and #265 changes them:

| Gym | File |
|---|---|
| 1 | `130-brock-deck.md` |
| 2 | `130-misty-deck.md` |
| 3 | `130-lt-surge-deck.md` |
| 4 | `130-erika-deck.md` |
| 5 | `130-koga-deck.md` |
| 6 | `130-sabrina-deck.md` |
| 7 | `130-blaine-deck.md` |
| 8 | `130-giovanni-deck.md` |

## 11. The collection of the player

- At the start of the game, the player picks a region and gets its 3 starters. A run starts with the 3 starters.
- Later, the player brings a roster of 6 and swaps between them.
- The collection is permanent. Between runs, the player can change the deck that starts the run.
- During a run, the player buys or unlocks more cards.

| Source of a card | The card stays | Frequency |
|---|---|---|
| Usual sources in a run | For that run | Usual |
| A leader drops a card that has the signature tag | In the collection | Incredibly rare |
| A rare shop upgrade that sells permanent unlocks | In the collection | Rare |

| Part of the starting collection | Cards | In the default deck |
|---|---|---|
| Baseline | 30 | Yes |
| Theme cards: 4 copies for each of Fire, Grass and Water | 12 | No |
| Region cards: 1 copy for each of Fire, Grass and Water | 3 | No |
| **Total** | **45** | **30** |

- The minimum deck is 40 cards. A tutorial shows the player how to add 10 or more of the 15 starter cards.
- The baseline has 2 Lost Pokemon cards and 2 Rescue cards. The other baseline cards are `[Proposed]`.
- The theme cards are Rare. Their names, texts and numbers are `[Proposed]`.
- The region cards of Kanto are Tail Flame, Seed on Its Back and Into the Shell. They are Legendary and have the `extra-play` tag.

The list and the text of each card are in `docs/issue-files/issue-130/130-player-deck.md`.

## 12. Open questions

Questions about one leader deck are in the file of that deck.

### Flow, levels and Patience

- `[Open]` The burn time of the timer.
- `[Open]` The base level of the maps of gyms 3 to 8.
- `[Open]` The Patience of each leader, the size of the band, and the levels outside it.
- `[Open]` The XP rate of each map, and how it fits the enemy counts.
- `[Open]` The level targets of the other regions (#266).
- `[Open]` How the leader selects the time of its Gym call.

### Board and heights

- `[Open]` How the weights of each leader change the noise field.
- `[Open]` How a count changes with the height. For example, 3 Elites x 1.1 is not a whole number.
- `[Open]` The size of the board in loop 2 and after it. Jess: later.
- `[Open]` A leash distance for the enemies that chase the player.
- `[Open]` More cell bonuses, and how a curseboon rolls: separate rolls, or tiers of equal strength.

### Cards

- `[Open]` The energy cost of each card, the difficulty ratings and the threshold of a hard room.
- `[Open]` The energy cost of a building. A PokeCenter is a heal that uses almost no time.
- `[Open]` The footprint of each card. Turn a room has no effect on a shape that is the same on each side.
- `[Open]` What a rare or legendary room gives to its neighbors. Jess: this belongs to the design of each card.
- `[Open]` The rarity of the Lost Pokemon and Rescue cards, and where such a card goes after it gives a Pokemon.
- `[Open]` The leader cards that get the signature tag.
- `[Open]` The ways to remove or replace cards during a run.
- `[Open]` The effect of rain on Tail Flame.
- `[Open]` The Silver room and the Training room: a percent, or a fixed reward that the player can see.
- `[Open]` The region cards of the other regions, and how the player gets them.
- `[Open]` How the player gets the Pokebox Terminal card.
