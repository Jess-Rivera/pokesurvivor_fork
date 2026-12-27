# 130: Card design, first pass (talk 10)

Design talk between Jess and the AI agent on 2026-12-27 (Claude Code). Jess started the card design again from zero. Thus an older card rule applies only if this file repeats it. If this file disagrees with `130-board-and-gym-call.md` or `130-room-cards.md` about cards or the card stage, this file wins. It is not a spec, and no code uses it.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

Each number in this file is a placeholder.

## The loop in short

```mermaid
flowchart LR
  A[Card stage: the two sides build a section of the map] --> B[The timer starts to burn]
  B --> C[Clear rooms]
  C --> D{Timer empty?}
  D -- no --> C
  D -- yes --> E[The cleared rooms and their difficulty set the gauge]
  E --> A
```

## The timer and the gauge

Jess:

- The game shows a timer that burns during the action part. Thus the action part has pressure too.
- The number of rooms that the player cleared, modified by their difficulty, sets the gauge of the player for the next card stage.
- A card stage does not come after each room. One card stage for each map is not correct either.
- The card stage works as a rope, as the memory gauge of the Digimon card game does. The two sides continue to place rooms and play counters until one side gets to the threshold.
- A hand of 3 cards and a baseline of one room do not give the skill expression that Jess wants.

This timer replaces the older ruling "A timer MUST NOT be a pressure" in `130-room-cards.md`.

Ideas from the pressure test of the timer:

| Problem | Proposed rule |
|---|---|
| The timer ends during a fight | The fight ends first, then the card stage starts |
| The player cleared each room before the timer ends | The player can start the card stage early |
| Shops, level-up picks and the map view | The timer stops |
| Slow teams, for example poison or tank teams | The burn time is long enough for a slow team |
| A weak player clears less, then has less gauge | A limit on the disadvantage. This problem needs a playtest. |

## Card types (Jess)

| Type | Rule |
|---|---|
| Room | It has a 3x3 image. The center is the placed cell. The shaded cells around it get the adjacency effect. The owner turns it for free at the placement. |
| Action | A side plays it on its own turn |
| Response | A side plays it only in response to something, on its own turn or on the turn of the other side |
| Class | It gives a strong curseboon that changes the game until the player beats the leader |

- Each card goes to the discard pile, unless something says a different thing.
- At the end of the card stage, each side discards its hand and draws a new hand, unless a card says a different thing.
- A side MAY play its full hand in one turn.
- A deck has about 60 cards.

### Responses and priority (Jess)

- The model is the priority system of Magic: The Gathering. A side MAY respond to a response.
- From the second response in a chain, each response costs more than the one before it.
- A Response card needs the `self-respond` tag to respond to a play of its own side.
- Response cards have three kinds only: cancel, redirect and protect.

Idea: the plays of a chain resolve from the last one to the first one, after the two sides pass.

## Room cards (Jess)

| Side | Center cell | Adjacency cells |
|---|---|---|
| Player | Room bonuses at full value, objects, buildings | Room bonuses at reduced value, setup effects, small {type} bonuses |
| Leader | Only bad effects | A small bad effect and a small good effect |

- A harder room gives better rewards. The rule applies to each room.
- A setup effect can prepare a card or a fight. For example, the next room on the cell gets a stronger center, or the enemies in the room start at less HP.
- When a room moves, or when it leaves the board, its adjacency effects go with it.
- Common room cards may be only a blank room: no bonus and no footprint. The reason is that the first drafts (5% and 20%) were much too strong, and Jess had about 1% in mind.
- Later pass: if a cell has several setup effects, they merge into one very large boon.

Idea: the bad effects of a leader center make the room harder, not poorer. Thus a cut of XP or of currency does not fit there.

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

## Class cards (Jess)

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

### Leader signatures (Idea that Jess liked)

| Leader | Effect |
|---|---|
| Brock | Your rooms cannot be moved, destroyed or returned to the hand. You cannot turn your footprints. |
| Misty | Your adjacency effects also go to the next cell out. Your centers are 0.6x. |
| Lt. Surge | The other side cannot respond to your first Response each stage. If you play no Response, you discard a random card before your next turn. |
| Erika | Your rooms start at 0.5x. They grow by 0.25x for each stage in which nobody clears them. |
| Koga | Your rooms are face down for the other side until someone goes in. You cannot play cancels. |
| Sabrina | At the start of each card stage, the two sides swap hands |
| Blaine | Your destroy cards cost half. After each stage, one of your own rooms burns down at random. |
| Giovanni | You may bury a card from your hand to cancel a play that is not a Class card. All your Response cards are dead. |

## Open

- [Open] When does the timer burn: always (but not in menus and shops), or only during a fight?
- [Open] How does the game measure the difficulty of a room?
- [Open] What does the threshold do: end the card stage, or only pass the turn?
- [Open] Do the points that move the level and the gauge become one number?
- [Open] The size of the hand. Jess compared 3 and 5, then said that 3 does not give enough skill expression.
- [Open] Does a second card on a turn still need the `extra-play` tag? The gauge may replace the tag and the baseline of one room.
- [Open] The direction of the points of a Class card. First version from Jess: the player raises the level of the map, and the leader lowers it. Jess also said "maybe vice versa".
- [Open] Is the blank room the only common card, or do common Action and Response cards exist?
- [Open] The uncommon and rare cards of each type, with their costs.
- [Open] The number of cards in a deck: a set size or a minimum.
