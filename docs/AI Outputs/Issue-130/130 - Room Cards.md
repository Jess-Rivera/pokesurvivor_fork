# 130: Room cards (talk 6)

Design talk between Jess and the AI agent on 2026-12-26 (Amazon Quick). This file is a record of ideas. It is not a spec, and it changes no rule. Talks 1 to 5 are in `130 - Game Direction and Maps.md`.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

## Background

Before talk 6, Jess tested a map method outside this repo. Jess liked this version best:

1. Sites: a Poisson disc that has a gap from a noise field. Thus some patches get big cells and other patches get small cells.
2. Cells: a Voronoi cell for each site. Two cells that share a border are neighbors.
3. Height: a second noise field sets the height of each site. The slope between two neighbors makes an open link, a ledge (one way, high to low) or a cliff (no link).

The result is a semi-open map of rooms. The talk 6 idea is different. The map does not come from a generator before the run. The player and the Gym Leader make the map during play, one room at a time.

Current game (`js/world/world.js`): the world is one open arena that has no edge. The game makes terrain from noise in chunks of 16 by 16 tiles. `G.World.setArena` makes a round arena that has walls for a gym fight. The game has no rooms now.

## The idea (Jess)

- The map is a grid. Each room has an irregular shape inside one grid cell.
- The player builds a deck of room cards. The deck is a second build axis, next to the team.
- After the player clears a room, the player and the Gym Leader play a card stage. In the card stage, the two sides put cards on the open doors of that room.
- The gym is a card in the leader's deck. The leader does not want to play the gym card. The goal of the leader is to drain the resources of the player before the fight.
- Some cards in the deck of the player help to force the gym card out of the leader's deck.
- The flow of the card stage MAY change later. Jess said that the picks can get tuning.

## Terms

| Term | Meaning |
|---|---|
| Door | Jess's word for an Exit (the Terms table of `130 - Game Direction and Maps.md`: the point where one room meets another). A grid room has up to 4 doors. |
| Card stage | The phase between two rooms, when the two sides play cards. Cards play only in a card stage. |
| Room card | A card that its owner puts on a door. The card sets the room behind that door. |
| Action card | A card that has an effect when its owner plays it. It does not go on a door. |
| Gym card | A room card in the leader's deck. Its room is the gym. |
| Draw pile | The face-down cards of one side. Jess also calls it the deck. |
| Hand | The cards that one side holds. The full size is 3. Jess chose 3 from the rule of 3 that roguelikes use. |
| Discard pile | The face-up pile of one side. The two discard piles are face up. |
| Board | The room cards that are on doors. A card on the board is not in its draw pile or its discard pile. |
| Spent pile | The pile for action cards after their effect. The pile is face up. The name is `[Open]` (Jess also said "exile"). |
| Stack | A term from Magic: The Gathering. A card that a side picked is on the stack until the side puts it on a door. |
| Response window | A step in which the other side can play a card. Jess models the windows on the priority system of Magic: The Gathering. |
| Collection | The cards that the player keeps for all runs. |

## The card stage (Jess)

1. The current room ends.
2. If a first door is open, the player has the turn. If that door is the only door, a coin flip selects the player or the leader.
   - 2a. The player picks a card from the hand. Then the leader has a response window (2a1).
   - 2b. The player puts the card on an open door. Then the leader has a response window (2b1).
3. If a second door is open, the leader has the turn.
   - 3a. The leader picks a card from its hand. Then the player has a response window (3a1).
   - 3b. The leader puts the card on an open door. Then the player has a response window (3b1).
4. If a third door is open, the player and the leader each pick a card.
   - 4a. The two cards go face down into a pile between the two sides. The game shuffles the pile and draws the top card. The top card goes on the third door.
   - 4b. Neither side gets a response window in step 4.
5. The player puts the hand face up on the discard pile. Then the player draws 3 cards.
   - 5a. If the draw pile has fewer than 3 cards, the player draws the cards that are there. Then the player shuffles the discard pile face down. The shuffled pile becomes the draw pile.
6. The leader puts its hand on its discard pile. Then the leader draws 3 cards.
   - 6a. Step 5a applies to the leader too.

```mermaid
flowchart TD
  A[Room ends] --> B{First door open?}
  B -- no --> E
  B -- yes --> C{Only door?}
  C -- yes --> F[Coin flip: player or leader]
  F --> T1
  C -- no --> T1[Player turn: pick, leader response, place, leader response]
  T1 --> D{Second door open?}
  D -- yes --> T2[Leader turn: pick, player response, place, player response]
  D -- no --> E
  T2 --> G{Third door open?}
  G -- yes --> T3[Each side picks 1 card. Shuffle the 2 cards face down. The top card goes on the door.]
  G -- no --> E
  T3 --> E[Player discards the hand and draws 3]
  E --> H[Leader discards its hand and draws 3]
```

## Hands and piles (Jess)

- A hand of 3 cards MUST cover the full card stage. A response costs a card that the side can also put on a door.
- A room card on the board MUST NOT go back to its draw pile or its discard pile on that map.
- After an action card has its effect, the card MUST go to the spent pile.
- The board and the spent pile MUST go back to their owner at the start of the next map.
- The card that loses the blind draw of step 4 MUST go to the discard pile of its owner.
- If a draw pile has fewer than 3 cards, the side MUST draw the cards that are there. The side plays the card stage with a short hand.
- A side MUST shuffle its discard pile into a new draw pile only when its draw pile has 0 cards.
- The decks of the player and the leader MAY hold room cards and action cards. The two kinds MUST use the same deck and hand slots.
- A door that faces a room that is already on the grid MUST link to that room.

## Removal cards (Jess)

The player has action cards that act on the leader's deck. Two removal types are in the talk:

| Card | Effect |
|---|---|
| Hand removal | The player sees the leader's hand and removes one card. |
| Top removal | The player removes the top card of the leader's draw pile. The player does not see the card first. |

Other action cards MAY lower the hand size of the leader.

- A removal card MUST reveal the gym card if the gym card is the target. Then the gym card MUST play at once. The player MUST put the gym card on a door.
- The rule applies to the two removal types. The player MAY remove the gym card from the leader's hand, and then the gym card plays at once.
- The player plays a removal card in a response window. Thus the player can use a removal card only at 3a1 or 3b1, in the turn of the leader.
- If the leader's draw pile has 0 cards, top removal MUST shuffle the leader's discard pile into a new draw pile first.
- A card that the leader picked is on the stack. Hand removal MUST NOT see or remove the card on the stack. It sees only the other cards in the hand.
- A normal card MUST NOT act on the stack. Very rare cards MAY act on the stack.

## The gym card (Jess)

- The leader SHOULD skip the gym card when it can. If the leader's weights and the blind draw of step 4 select the gym card, the player fights the gym earlier, with more resources.
- The board takes each card that a side plays. Thus the leader's deck becomes smaller, and the leader must play the gym card at the end.
- The gym door is a door that the player can go to when the player is ready. The gym is not the forced next room.
- Card stages MUST continue until one of these events:
  - The player goes into the gym.
  - The player and the leader have no cards. Then the only next step is the fight with the leader.
- In this version of the game, regeneration of HP for each second MUST NOT be a persistent buff that the player can get.

### Escalation after the gym card (Jess)

The pressure after the gym card is a choice of the player, not a timer:

1. The gym card goes on a door. Escalation is 0.
2. The player goes into a room that the player did not clear before. A card stage follows the room. Escalation is 1.
3. The player can walk across cleared rooms to the gym. Or the player can go into a new room, and the next card stage adds 1 to escalation.

Current rule (decision 2026-10-22-gym-gate-is-a-pressure-mechanic-escalation-not-come-when, canonical BOSS-REWORK.md "3f. Gate escalation"): a gym gate opens a 37 s grace. Then every 10 s, the wild spawn level and the leader's locked level rise by 1, with no cap. The talk 6 idea replaces the timer with a step for each card stage. A change to the rule needs a new decision.

## Between maps (Jess)

- After the player beats the Gym Leader, all cards of the player MUST go back to the deck.
- Shops and other sources MAY add cards to the deck or remove cards from it for one run.
- Very rarely, the player MAY add a card to the collection for all runs. The card is meta progression.

## The leader's deck (Jess)

- The contents are `[Open]`.
- The leader's deck MUST get better (harder) as the loop number and the gym number rise.
- The game MUST NOT show the leader's deck list. The player learns the list from play. Jess calls the knowledge implicit progression: something that the real player gains. Explicit progression is something that the player earns in the game.

## Effects of the rules (Idea)

Facts from the talk. None of these items ranks an option.

| Topic | Fact |
|---|---|
| Two clocks | The leader's deck size sets the most rooms before the gym card. Removal cards make the count smaller. |
| A lumpy clock | Each card stage takes up to 3 cards from a draw pile. When a draw pile has 1 or 2 cards and one is the gym card, a short hand can force the gym card. |
| Cost against gain | Each room gives XP, catches and loot, and it costs HP, fatigue and items. If a room gives more than it costs, a leader that skips the gym card makes the player stronger. If a room costs more than it gives, the drain works. |
| Grow or push | A removal card means one less room. Thus the player gets less drain, but also less XP, fewer catches and less loot. |
| The leader's own clock | Leader responses at 2a1 and 2b1 also take cards from the leader's deck. Thus a leader that responds brings its gym card nearer. |
| The player's clock | The player's deck also gets smaller on each map. If the player's deck becomes empty first, the leader puts cards on more doors. A thin deck at a shop gives better cards but fewer doors that the player controls. |
| Information | The discard piles, the spent piles and the board are face up. A player who knows the leader's deck list can count the cards that stay in the leader's draw pile and hand. |
| Reshuffle | Top removal on an empty draw pile shuffles first. Thus the gym card can come back from the discard pile and show on the same removal. |
| Map shape | A coin flip decides a room that has 1 door. When the leader wins the flip, its card is the only placement, and the leader stalls for free. A map that has many 1-door rooms gives the leader more stalls. |
| Gym position | The player places a gym card that a removal reveals. Thus the player selects where the gym fight sits. |
| Feel risk: downtime | A card stage has up to 3 picks and 4 response windows after each room. If rooms are short, the card stage can take longer than the fight. |
| Feel risk: walks back | Doors that link back can make long walks through cleared rooms to the gym. |

Games that use a similar pattern:

| Game | Pattern |
|---|---|
| Loop Hero | The player builds the map from a deck of cards. Each card adds danger and loot. |
| Darkest Dungeon | Supplies drain over an expedition before the boss. |
| Hades | A door shows the reward behind it before the player selects it. |
| Halls of Torment | A "Time Remaining" counter shows how near the final boss is. A count of the leader's deck could show the same thing. |

## Links to other #130 work (Idea)

- Talk 3, method C (abstract grid): rooms sit on a grid, and links join only grid neighbors. The talk 6 grid uses the same shape.
- The room content model of 2026-12-19 (STATE.md) gives each route a role table: encounter, obstacle, puzzle, gate and boss. The role tables MAY become the contents of room cards and of the leader's deck.
- Fatigue and the Morale panel (#237) MAY be the resources that the leader drains.

## Open

- [Open] A cleared room can have no open door. Then the gym card or a room card has no place. Jess said that the problem has a solution.
- [Open] Response chains: one response for each window, or a chain as on the stack of Magic: The Gathering? A hand of 3 limits a chain.
- [Open] A removal can reveal the gym card at 3a1 or 3b1. Then what happens to the card on the stack? Does step 4 still run?
- [Open] What does one step of escalation do? Is it +1 level, as in the current gate rule?
- [Open] The contents of room cards and of action cards.
- [Open] The contents of the leader's deck, and its size for each loop and gym.
- [Open] The weights that the leader uses to skip the gym card.
- [Open] What makes a room behind a leader door worth a visit?
- [Open] The size of the grid, the Start cell and the edge of the map.
- [Open] The name of the spent pile.
- [Open] Does the Poisson disc and height method still have a job, for example the shape of the room inside each grid cell?
- [Open] Talk 1 says that a slow player gets a large penalty. How does that penalty fit when time is not the pressure?
