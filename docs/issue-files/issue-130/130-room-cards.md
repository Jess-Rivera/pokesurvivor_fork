# 130: Room cards (talk 6)

> **History (2026-12-28).** The rules of the map-card system are in `docs/specs/world/map-cards.md`. If this file disagrees with the spec, the spec wins. These sections still hold rulings that the spec does not own: "Fights and doors (talk 7)", "Runs, saves and modes (talk 7)" and "ECS direction (Jess)".

Design talk between Jess and the AI agent on 2026-12-26 (Amazon Quick). The talk has five parts: the card stage, the board, the room cards, the modifier tags and the ECS direction. This file is a record of ideas. It is not a spec, and it changes no rule. Talks 1 to 5 are in `130-game-direction-and-maps.md`.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

Jess selected room cards on 2026-12-27 (decision `2026-12-27-130-room-cards-are-the-map-method`). The rulings of talk 7 are in "Fights and doors (talk 7)".

Talk 8 changed many of these rules on 2026-12-27. The newest rules are in `130-board-and-gym-call.md`, and that file wins. Its section "Old rules that this talk replaces" lists each change.

## Background

Before talk 6, Jess tested a map method outside this repo. Jess liked this version best:

1. Sites: a Poisson disc that has a gap from a noise field. Thus some patches get big cells and other patches get small cells.
2. Cells: a Voronoi cell for each site. Two cells that share a border are neighbors.
3. Height: a second noise field sets the height of each site. The slope between two neighbors makes an open link, a ledge (one way, high to low) or a cliff (no link).

The result is a semi-open map of rooms. The talk 6 idea is different. The map does not come from a generator before the run. The player and the Gym Leader make the map during play, one room at a time.

On 2026-12-27, Jess selected room cards. The Poisson disc and height method is not in use.

Current game (`js/world/world.js`): the world is one open arena that has no edge. The game makes terrain from noise in chunks of 16 by 16 tiles. `G.World.setArena` makes a round arena that has walls for a gym fight. The game has no rooms now.

## The idea (Jess)

- The map is a grid. Each room has an irregular shape inside one grid cell.
- The player builds a deck of room cards. The deck is a second build axis, next to the team.
- After the player clears a room, the player and the Gym Leader play a card stage. In the card stage, the two sides put cards on the open doors of that room.
- The gym is a card in the leader's deck. The leader does not want to play the gym card. The goal of the leader is to drain the resources of the player before the fight.
- Some cards in the deck of the player help to force the gym card out of the leader's deck.
- The flow of the card stage MAY change later. Jess said that the picks can get tuning.
- The spawn system MUST get a rework for the room card method. The drip from a ring, the tides and the cap of 64 live enemies in `js/systems/spawner.js` describe the current game.

## Terms

| Term | Meaning |
|---|---|
| Door | Jess's word for an Exit (the Terms table of `130-game-direction-and-maps.md`: the point where one room meets another). A grid room has up to 4 doors. |
| Card stage | The phase between two rooms, when the two sides play cards. Cards play only in a card stage. |
| Room card | A card that its owner puts on a door. The card sets the room behind that door. |
| Action card | A card that has an effect when its owner plays it. It does not go on a door. |
| Gym card | A room card in the leader's deck. Its room is the gym. |
| Draw pile | The face-down cards of one side. Jess also calls it the deck. |
| Hand | The cards that one side holds. The full size is 3. Jess chose 3 from the rule of 3 that roguelikes use. |
| Discard pile | The face-up pile of one side. The two discard piles are face up. |
| Board | The room cards that are on doors. A card on the board is not in its draw pile or its discard pile. |
| Buried pile | The pile for action cards after their effect. The pile is face up. Jess chose the name. It replaces "exhausted", because docs/specs/glossary.md "Fatigue" uses "exhausted" for a copy at 80% fatigue or more. |
| Stack | A term from Magic: The Gathering. A card that a side picked is on the stack until the side puts it on a door. |
| Response window | A step in which the other side can play a card. Jess models the windows on the priority system of Magic: The Gathering. |
| Collection | The cards that the player keeps for all runs. |
| Pocket | A cleared room that has no open door. Rooms hold all 4 sides of a pocket. |
| Pocket stage | The card stage after the player clears a pocket. |
| Footprint | The 3x3 grid that a room card shows. |
| Main effect | The effect of the center cell of a footprint. It applies to the room of the card. |
| Adjacency effect | The effect of the shaded cells of a footprint. Each shaded cell touches the center cell by a side or by a corner. |
| Modifier | A change to a stat of a room, for example +5% XP. It stays on its cell for the map. |
| Content | Enemies or objects that an effect puts in a room. The player beats them or uses them. |
| Respawn | A keyword on a card. A cleared room in the footprint gets its content again. |
| Spawn Level points | A cost on each card. When a side plays the card, the points raise the monster level of the map. |
| Chaser | An enemy of a respawned room that follows the player out of that room. |

Jess: the card terms need a full terminology pass. docs/specs/glossary.md already uses three of the words for other things:

| Word | Other meaning in docs/specs/glossary.md |
|---|---|
| Card | Level-up cards (Cards Taken, Card Reroll) and the cards of a leader mon |
| Pocket | The pockets of the Character Upgrades |
| Board | The UI library board. The PokeSwarm board is also a board. |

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

- Each response window MUST allow one response at most. A response MUST NOT get a response. Jess wants the card stage short and simple.

## Hands and piles (Jess)

- A hand of 3 cards MUST cover the full card stage. A response costs a card that the side can also put on a door.
- A room card on the board MUST NOT go back to its draw pile or its discard pile on that map.
- After an action card has its effect, the card MUST go to the Buried pile.
- The board and the Buried pile MUST go back to their owner at the start of the next map.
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
- If the gym card takes the last open door, the card on the stack MUST go on an empty cell next to any room (the pocket reach).
- A removal can reveal the gym card at 3a1 or 3b1. Then the leader's card on the stack MUST still go on another open door, if one is open. If the gym card takes the third door, step 4 does not run.

## The gym card (Jess)

- The leader SHOULD skip the gym card when it can. If the leader's weights and the blind draw of step 4 select the gym card, the player fights the gym earlier, with more resources.
- The gym card MUST NOT be in the first hand of the leader (Jess, 2026-12-27, after the #263 test).
- The board takes each card that a side plays. Thus the leader's deck becomes smaller, and the leader must play the gym card at the end.
- The gym door is a door that the player can go to when the player is ready. The gym is not the forced next room.
- Card stages MUST continue until one of these events:
  - The player goes into the gym.
  - The player and the leader have no cards. Then the only next step is the fight with the leader.
- In this version of the game, regeneration of HP for each second MUST NOT be a persistent buff that the player can get.
- A timer MUST NOT be a pressure. The decks and escalation are the only pressure.

### Escalation after the gym card (Jess)

The pressure after the gym card is a choice of the player, not a timer:

1. The gym card goes on a door. Escalation is 0.
2. The player goes into a room that the player did not clear before. A card stage follows the room. Escalation is 1.
3. The player can walk across cleared rooms to the gym. Or the player can go into a new room, and the next card stage adds 1 to escalation.

- Each step of escalation MUST add 1 to the wild spawn level and 1 to the leader's locked level, as the current bump does.

Current rule (decision 2026-10-22-gym-gate-is-a-pressure-mechanic-escalation-not-come-when, canonical BOSS-REWORK.md "3f. Gate escalation"): a gym gate opens a 37 s grace. Then every 10 s, the wild spawn level and the leader's locked level rise by 1, with no cap. `G.Gym.escBump()` holds one shared value. The game reads the value at wild spawn and at gym entry. The talk 6 idea keeps the bump and replaces the timer with a step for each card stage. A change to the rule needs a new decision.

## Levels (Jess)

Jess calls these rules the initial call for this version.

- Each leader MUST have a set level. The set level comes from the target level of that gym in the current format, which uses time.
- Each card MUST have Spawn Level points. When a side plays the card, the points add to a total for the map.
- Each 100 points MUST add 1 level to the monsters of the map.
- A strong card SHOULD have more points than a weak card. Placeholder examples from Jess: a weak card +5, a strong card +20, an uber card +180.
- The Spawn Level points replace an earlier answer of this talk: a ramp from the count of room cards that the leader did not place.

Current rule: `G.Stats.levelForTime` sets the run level from time. Wild Pokemon spawn at the run level. A gym fight is at the run level + 4 (docs/specs/glossary.md "Gym"). A change to the rule needs a new decision.

## Between maps (Jess)

- After the player beats the Gym Leader, all cards of the player MUST go back to the deck.
- Shops and other sources MAY add cards to the deck or remove cards from it for one run.
- Very rarely, the player MAY add a card to the collection for all runs. The card is meta progression.

## The leader's deck (Jess)

- The contents are `[Open]`.
- The leader's deck MUST get better (harder) as the loop number and the gym number rise.
- The game MUST NOT show the leader's deck list. The player learns the list from play. Jess calls the knowledge implicit progression: something that the real player gains. Explicit progression is something that the player earns in the game.

## The board (Jess)

- The grid MUST have no edge.
- The Start room MUST be at (0,0). The map grows from Start.
- Start MUST have 4 doors: right (1,0), left (-1,0), up (0,1) and down (0,-1).
- Start MUST hold a fight, as each other room does. The first card stage follows that fight.
- A card stage fills 3 doors at most. Thus the 4th door of Start stays open. A card stage at a neighbor of that cell can fill it, and a pocket stage can fill it.
- Each empty side of a room MUST be a door. A side MUST NOT be a wall.

### Pockets (Jess)

- In a pocket stage, each placement MAY go on any empty cell next to any room on the map. The rule applies to the player and the leader.
- In a pocket stage, the card that wins the blind draw of step 4 MUST go on a random empty cell next to any room.
- The pocket reach MUST apply only to a cleared room that has 0 open doors. In a room that has 1 door, the side that loses the coin flip places no card.
- The doors of a room MUST stay locked until the first clear of that room (see "Fights and doors (talk 7)").
- A kill of the last enemy of a room MUST start the card stage of that room. A respawned room is the exception (see "Respawn").
- Room cards MUST stay face up after their owner places them.
- Room card modifiers MAY depend on the board. Thus a pocket becomes a choice of risk and reward, not a placement rule.
- A stuck map does not need a rule now. Jess checks it in his sketch first.

Example from Jess's sketch: after 6 card stages, the map has 17 rooms, and the player cleared 6 of them. Room (1,2) becomes a pocket when the player clears it:

| Side of (1,2) | Room there | Placed after the clear of |
|---|---|---|
| Down | (1,1) | Room 1 |
| Left | (0,2) | Room 1 |
| Right | (2,2) | Room 3 |
| Up | (1,3) | Room 5 |

The pocket stage of (1,2) has 15 empty cells for its placements.

## Room cards (Jess)

Each number in the examples of this file is a placeholder. The numbers of the player and of the leader get tuning later.

A room card shows a footprint: a 3x3 grid. The center cell is the main effect. The shaded cells are the adjacency effect. The four example shapes from Jess:

| Shape | Adjacency cells | Count |
|---|---|---|
| Plus | up, down, left, right | 4 |
| Corner | up-left, up, left | 3 |
| C | up, up-right, right, down-right, down | 5 |
| X | the 4 corners | 4 |

An effect gives modifiers or content to a room:

| Output | Examples | Life |
|---|---|---|
| Modifier | +5% XP, +10% Common spawns, -15% XP, -0.5% HP/sec | Stays on its cell for the map |
| Content | Enemies and objects | The player beats it or uses it |

Example cards from Jess:

| Owner | Main effect | Adjacency effect |
|---|---|---|
| Player | +5% XP | +5% Gold |
| Leader | +10% Common monster spawn | -15% XP |
| Leader | (not given) | -0.5% HP/sec. Cleared rooms respawn. |

- `[Proposed]` The placer SHOULD turn the footprint before the placement. Jess leans to rotation. Without rotation, one effect can need a card for each facing.
- A shape that is not the same as its mirror image MUST also have a flip. Such a shape has up to 8 facings. The four example shapes do not need a flip, because a turn already gives the mirror image of each one.
- An adjacency effect on an empty cell MUST stay on that cell. The effect MUST apply to each room that a card puts on the cell later.
- Modifiers of the same stat MUST add. The total has no cap. In the ECS model, the rule is the "increased" step (see "ECS direction").
- A total below 0 MUST apply. For example, -120% XP takes XP from the player.
- Negative XP MAY de-level the team (see "De-level").
- An HP/sec modifier MUST apply only while the player is in that room.
- A card MUST NOT re-arm a cleared room, unless the card has the respawn keyword.

## Respawn (Jess)

Respawn and an HP/sec modifier are two separate modifiers. One card can hold the two.

- Only leader cards MAY have the respawn keyword.
- Respawn MUST apply on each clear of a room in its footprint, for the full map.
- A respawned room MUST re-arm when the player leaves it. A clear stays clear while the player is in the room.
- A clear of a respawned room MUST NOT start a card stage.
- Each respawned room MUST have its own respawn counter. Each respawn MUST add 1 enemy level in that room. The respawn counter is not the gym escalation.
- The player MAY walk across a respawned room and not clear it.
- The enemies of a respawned room MUST chase the player out of the room.
- A kill of the last enemy of the room MUST count as a clear, inside or outside the room. The clear adds 1 to the respawn counter. The room re-arms when the player is out of it.
- A chaser follows until the player kills it. A leash distance is `[Open]`.
- A chaser MUST follow the player through doors.
- A stamped modifier MUST move with a chaser. A room modifier MUST NOT move with a chaser (see "Modifiers and tags").

## De-level (Jess)

- A de-level MUST remove the last level-up card that the player took.
- When the player gets the lost level again, the player MUST get a new pick.

## The effect pool (Jess)

The first draft of the effect pool for player cards:

| Main effect | Adjacency effect |
|---|---|
| +1% XP | +1% XP |
| +1% PokeCoin | +1% PokeCoin |
| +1% Silver | +1% Silver |
| Place a Move Trainer | +5% move speed |
| Place a TR Shop | +5% dodge distance |
| Place a PokeCenter (a new building that heals) | +10% {stat} |
| Place a small chest | Reduce a negative modifier by 10 points |
| Place a large chest | |
| +5% move speed | |
| +5% dodge distance | |
| +10% {stat} | |
| Place N typed objects, for example grass tufts that boost Grass types, or lava puddles that boost Fire types | |

- A card MUST roll its main effect, its adjacency effect and its shape from pools. The model is the affix roll of Diablo.
- An effect that reduces a negative modifier MUST take points off the total. For example, 10 points change a -15% XP total to -5%.
- A typed object MUST boost a Pokemon only while the Pokemon stands in the area of the object.

## Modifiers and tags (Jess)

- Each modifier MUST have tags.
- A room, a card or a spawned Pokemon MUST collect each active modifier. Then it MUST apply each modifier that has matching tags.

The tags in the talk:

| Group | Tags |
|---|---|
| Target | player, enemies, all |
| Scope | room, stamped, onetime |

| Scope | Rule |
|---|---|
| Room | The modifier applies at once, and only inside the boundary of the room. |
| Stamped | The modifier goes on a Pokemon when the Pokemon spawns. The modifier moves with the Pokemon from room to room. |
| Onetime | Jess gave the tag in an example. The rule is `[Open]`. |

Example modifier list of one room, from Jess:

| Modifier | Tags |
|---|---|
| Mod1 | player, room |
| Mod2 | all, room |
| Mod3 | enemies, stamped |
| Mod4 | player, onetime |

- XP, PokeCoin and Silver modifiers MUST be room modifiers. Thus a kill pays the rate of the room where the kill happens.
- Idea: the scope of a typed object fits as an area tag, and a type tag (for example Grass) fits in the target group.

## Fights and doors (talk 7)

Design talk between Jess and the AI agent on 2026-12-27 (Claude Code).

### Rulings (Jess)

- When the player goes into a room that the player did not clear before, all doors of the room MUST lock.
- The doors MUST open after the clear of the last wave.
- A respawned room MUST NOT lock its doors. The player MAY walk across it, and its enemies chase the player.
- 75 enemies at the same time are too many for this style of game. A large count needs waves.
- The length of a fight is the main control for the downtime risk of the card stage. If fights are too short, the game does not feel like Hades or The Binding of Isaac.
- Combat SHOULD go back to the pure mainline equations. The survivor multipliers on attacks, HP and status times go away. The slower fights and the manual aim make the change possible.

- Moves have longer cooldowns with manual aim. The player juggles the attacks of the kit.
- Cooldowns MUST continue on the bench. Thus the player can also juggle the team.
- The delay between two swaps MUST be much shorter than the current 5 s (`js/systems/team.js` SWAP_LOCK).
- A swap that the player selects MUST protect the Pokemon only for the visual transition, a couple of frames. The current protection is 0.5 s.
- The first target for a room is 1 to 2 minutes on average. The first target for a card stage is 15 to 20 seconds.
- Level-up cards SHOULD change how a move works, for example its area or its number of projectiles. Damage bonuses SHOULD stay small, near the size of a mainline item.
- The new game is a full change of genre. Thus each rule of the current game is open to change.

Two notes on these rulings (Idea):

- The protection of 0.5 s stays when a Pokemon faints and the next Pokemon replaces it. Jess did not rule on this case.
- docs/specs/moves/combat-rules.md has two lines about bench cooldowns, and the lines disagree. The ruling above applies to the new game.

### PP (Idea)

The resolver already makes the cooldown of an attack from its PP. The agent advised against a PP counter. One attack each second uses about 900 attacks in a map of 15 rooms, and a full team has about 360 PP. Jess did not rule on a PP counter.

### Map length and the leader's deck (Jess)

The first values are a start point for tuning:

| Gym | Card stages in the map | Room cards in the leader's deck, without the gym card |
|---|---|---|
| 1 | About 5 | 8 |
| 8 | About 12 | 18 |

The estimate (Idea): a full card stage puts about 1.5 leader room cards on the board. Door 2 takes one card, and door 3 takes one card half of the time. Action cards are not in the estimate. Removal cards make the map shorter.

Rules for action cards in the two decks:

- The first mix is 1 action card for each 3 room cards, for the player and the leader.
- If a side has no room card for a door, the door MUST stay closed. A later card stage or a pocket stage can fill the cell.
- If only one side has a room card for door 3, that card MUST go on the door without a draw.
- The leader MUST play the gym card when it must fill a door and the gym card is the only room card in its hand.

### Safe rooms (Jess)

- A room that has a building MUST be a safe room. The buildings are the Move Trainer, the TR Shop, the PokeCenter and the Pokebox Terminal.
- A safe room has no fight, and its doors do not lock because of a fight.
- The Spawn Level points of the card MUST pay for the safety of the room.
- In a safe room, the HUD MUST show a "Card Stage" prompt. The player starts the card stage from the prompt.
- The player MAY start the card stage and not use the building. The player MAY come back to the building later.
- Each PokeCenter MUST heal one time only.
- Each Pokebox Terminal MUST work one time only. A deck MUST NOT have more than one "Pokebox Terminal" card. Thus the player can swap one Pokemon for each map.

### Facts about the multipliers (Idea)

| Survivor value now | Location | Mainline |
|---|---|---|
| HP x 2.0 | `js/core/stats.js` HP_SCALAR | x 1 |
| Wild damage x 0.5 | `js/core/stats.js` ENEMY_DMG_SCALAR | x 1 |
| Wild Power 27 | `js/core/stats.js` ENEMY_POWER | The Power of the real move |
| Status turn 2 s | docs/specs/moves/balance.md | Mainline has turns, not seconds |

The player's damage has no multiplier now (DMG_SCALAR is 1.0).

### Open (talk 7)

- [Open] The length of one turn in seconds, and if attacks and status use the same turn.
- [Open] The exact swap delay. Jess (talk 12): the delay is very short, but it is not zero. The first test value from the agent is 1 s.
- [Open] The number of waves, and the number of enemies in each wave.
- [Open] The list of level-up card effects, and the size of the damage bonuses.

## Card stage test (#263)

Jess played three maps on `tools/card-stage.html` on 2026-12-27. The page has no fights, and its cards are placeholders.

### Results

| Question | Result |
|---|---|
| Is a card stage short enough? | Yes. The median after the first map is 7.9 s, and the limit was 20 s. |
| How many card stages does a map of gym 1 have? | 5, 5 and 8. The target is about 5. |
| Can a map get stuck? | 0 stuck maps in 5,000 automatic maps |
| Do the choices matter? | Not yet. See the findings. |

A run of 500 automatic maps used the step times of Jess from maps 2 and 3. The median card stage was 9.6 s, and 8% of the card stages took more than 20 s. The times come from one player and 13 card stages, thus they are a first result.

### Findings (Jess)

- Jess never felt a reason to go into a room that the leader placed.
- The leader never made Jess think "oh shoot". Jess said that the cause is probably the prototype.
- Better cards and the grid bonuses concept may solve the two problems. Jess and the agent did not discuss grid bonuses yet.
- The page has a lot of text. The text made the card stages of the first map longer.

### Rulings (Jess)

- The gym card MUST NOT be in the first hand of the leader.
- An action card counts as a card. If a side has only action cards, the rule "the two sides have no cards" does not apply. The map continues, and an empty card stage still adds 1 to escalation.

Talk 8 replaced the two rulings, and it answers the findings. See `130-board-and-gym-call.md`.

## Runs, saves and modes (talk 7)

### Rulings (Jess)

- The game is a slow roguelike, as Caves of Qud is. A run is a long journey over many play sessions.
- The game MUST save a run between gyms. A run has a save slot.
- The game MUST pay PokeCoins after each gym, not at the end of the run.
- While a Pokemon is in a run, the Pokemon MUST be locked. The label is "Out on a Journey" or a similar text.
- Growth is slower than in the current game. The player must grow to beat a Gym Leader.
- The game SHOULD have a large variety of content.
- The game MUST have three modes. `Catch Em All` is the default mode.

| Rule | `Adventure!` | `Catch Em All` | `Be the Very Best` |
|---|---|---|---|
| Model | Roleplay mode of Caves of Qud | Classic mode of Caves of Qud | A Nuzlocke |
| When the player loses | The map starts again from the Start room, as if the player just beat the last Gym Leader | The run ends. The Pokemon go back to the Pokebox. | The run ends. The Pokemon are gone. |
| Save | After each gym. This mode permits a free retry. | The game writes each decision at once. The player cannot undo a decision. | The game writes each decision at once. The player cannot undo a decision. |
| Difficulty | The player selects it. It MAY set multipliers that are easier than mainline. | Fixed | Fixed |

- In `Be the Very Best`, a Pokemon that faints is gone.
- The team has one level. A Pokemon that joins during a run uses the team level.
- After a catch, a rescue or a Lost Pokemon event, the game asks the player: "Let NNNN join your team?".
- The "Pokebox Terminal" card lets the player bring a Pokemon from the Pokebox into the run. The player can have it in the deck only in `Be the Very Best`.

### Open (runs, saves and modes)

- [Open] How the player gets the "Pokebox Terminal" card.
- [Open] Can the player use a Pokebox Terminal when the team is full, to exchange a Pokemon that did not faint?
- [Open] What happens to a new Pokemon when the team is full? The agent proposes that it goes to the Pokebox, as it does now.
- [Open] After a loss in `Adventure!`, does the player keep the Pokemon that the player caught on that map?
- [Open] What does the game restore when the player quits during a fight? The agent proposes the current wave, with the HP and the faints at that moment.
- [Open] The number of save slots.

## ECS direction (Jess)

- The game MUST get a full rewrite to an ECS (entity component system), because Jess selected room cards.
- The game moves to rooms of the size of Hades or The Binding of Isaac. Thus hundreds of enemies and tens of thousands of projectiles are not a concern.
- Terrain stays with the map work (the tileset and WFC side). The Leader AI stays its own modules.
- Code structure calls belong to Jess.
- Jess wants some tests, but not hundreds.

ECS rules from Jess:

- A projectile MUST keep the attacker stats from the cast. The current `G.Stats.attackFactor` already works this way. Thus a shot that crosses a door keeps the modifiers of the room where the cast happened.
- Modifiers MUST combine in the order of Path of Exile:
  1. Flat values add.
  2. All "increased" and "reduced" percents add into one sum.
  3. Each "more" and each "less" percent multiplies the result on its own.
- Stage multipliers MUST become timed modifiers. The move to a manual attack and aim system comes before the ECS rewrite or with it (#175).
- A system MUST compute derived stats (for example Atk) at each read. A system MUST NOT keep them in a component. The current getters (for example `get atk()`) work this way.
- Development MUST use a Vite dev server. Jess uses Vite in other projects.
- The shipped build MUST run from a host, not from `file://` (decision `2026-12-26-216-hosted-build-only`).
- The ECS library is bitECS 0.4.0 (decision `2026-12-28-268-ecs-stack`). The spec for the ECS is `docs/specs/engine/ecs-architecture.md`.

Facts from the talk (Idea). None of these items ranks an option.

| Topic | Fact |
|---|---|
| Increased or more | Card text must say "increased" or "more". The five sources of `extraMul` multiply now, so they are all "more". If one source becomes "increased", the current damage numbers change. |
| Stages | Mainline stages are not linear: +1 is x1.5 and -1 is x0.67. Thus a stage modifier fits in the "more" step, with its value from the stage table. |
| Read at each read | A derived stat cannot be stale, because room modifiers change at each door and stages run out. At the scale of a Hades room, the cost is small. |
| Language | JavaScript can run an ECS. At the scale of a Hades room, the gain of an ECS is structure, not speed. |
| Libraries | See "ECS libraries". |
| Current entities | `WildEntity` has the subclass `Elite`, and `Elite` has the subclass `UberElite`. `PlayerEntity` has the subclasses `HumanPlayer` and `GymLeader`. In an ECS, Elite and Uber-Elite become components. |
| Attack and defense | Today two attacker functions exist: `G.Stats.attackFactor` for the player and `G.Stats.enemyAttackFactor` for enemies (Power 27, `ENEMY_POWER`). `extraMul` multiplies five modifier sources. In an ECS, a wild attack becomes a move entity, and one attack path serves wild, leader and player. |
| Moves | `docs/MOVE-AXIS-SCHEMA.md` splits each move into the axes Space, Delivery and Payload. Each axis fits as a component. An upgrade card fits as a tagged modifier on a move field. |
| Relations | Team stores (`G.Team.link`), move instances that a slot owns (combat-architecture:H25) and bond groups become relation components. |
| Order rules | H25 end reasons, D29 (the burst only at a natural end), R6 (children wait for the end of the step) and "active group first" (`activeGroup`) become the spec for the system order. A wrong order shows as a bug one frame late, not as a crash. |
| Tests now | `tools/smokes/` holds 391 files. Most of the files read class fields, and thus most of them break in the rewrite. |
| Ways to limit tests | A cap for each system. One file for each system. A check only after a bug gets past a feel test. Only the four kinds of the 2026-11-14 rule, with the retune test. |
| Other work | The rewrite can absorb or waste #111, #187 to #204 and #219. #256 (PixiJS) also changes the renderer. |
| Deferred code | The old network code read entities directly. #262 removed it, and the git tag `cloud-phase-reference` holds it. |
| Saves | Saves hold copies, not live entities. Thus the save format does not change. |

### ECS libraries (Idea)

GitHub figures on 2026-12-26. Jess selected bitECS on 2026-12-28. None of these rows ranks an option.

| Option | GitHub stars | Last push | License | Status | Component storage | Relations |
|---|---|---|---|---|---|---|
| [bitECS](https://github.com/NateTheGreatt/bitECS) | 1561 | 2026-08 | MPL-2.0 | Active (0.4) | Number IDs. A store can be any shape. TypedArrays are the fast path ([docs](https://github.com/NateTheGreatt/bitECS/blob/main/docs/Intro.md)). | Yes: `createRelation`. A `Hierarchy` query gives parents before children. |
| [miniplex](https://github.com/hmans/miniplex) | 1074 | 2026-04 | MIT | Active, slow | Plain JS objects | Not found in the docs |
| [koota](https://github.com/pmndrs/koota) | 781 | 2026-12-26 | ISC | Active (v0.6.6) | Object traits, and tag traits that have no data | Yes: `relation` |
| [Becsy](https://lastolivegames.github.io/becsy/guide/introduction) | 301 | 2026-10 | MIT | Active (v0.16) | ArrayBuffer, plus references to JS objects | Two-way entity references. It orders systems from the data that each system reads and writes. |
| [apecs](https://github.com/diffusionstudio/apecs) | 89 | 2026-09 | MIT | New (v0.1.0) | Numbers in typed arrays | Yes, plus a scheduler and change detection |
| [geotic](https://github.com/ddmills/geotic) | 199 | 2025-03 | MIT | Last release 2021 | Class components | Not found |
| [Ape-ECS](https://github.com/fritzy/ape-ecs) | 312 | 2023-03 | MIT | Last release 2020 | Plain object components | Entity reference values |
| [ECSY](https://github.com/ecsyjs/ecsy) | 1151 | 2025-04 | MIT | Archived | Class components | N/A |
| [wolf-ecs](https://github.com/EnderShadow8/wolf-ecs) | 143 | 2022-09 | MIT | Archived | Typed arrays | N/A |
| Own ECS | N/A | N/A | Own | N/A | The choice of Jess | The relations that Jess builds |

Facts for each library:

- Each library is an npm package in TypeScript or ESM. Under Vite, the game can import a library from `node_modules`.
- The game already has runtime libraries. `js/vendor/` holds minified copies of Preact, the Preact hooks, htm and the two Preact signals files, each with its license file. `tools/vendor/` holds cytoscape for tools only. `package.json` lists only dev dependencies.
- The React bindings of koota and the React and Solid bindings of apecs do not help, because the overlay uses Preact.

An own ECS needs these parts:

- Entity IDs, component maps and tag queries
- A relation and cleanup system for `Owner{slot}`, `TeamMember` and `Group`
- A command buffer that waits for the end of the step (rule R6)

An own ECS adds no dependency and keeps the vanilla `G.*` style. It has no library docs, no community and no debug tools.

Facts about bitECS (Idea):

| Topic | Fact |
|---|---|
| Relations | `createRelation` fits `Owner{slot}`, `TeamMember` and `Group`. A `Hierarchy` query gives parents before children. |
| Stores | A store can be any shape. Thus a modifier list can be an array of objects for each entity. |
| Systems | bitECS has queries and no system type. The game writes the system order as a list of functions. |
| Removal | A removed entity stays in the current query results. It leaves at the next query. Rule R6 defers spawns, not removals. |
| Builds | Version 0.4.0 ships ESM and CommonJS builds only ([package.json](https://github.com/NateTheGreatt/bitECS/blob/main/package.json)). A Vite build bundles it. |
| License | MPL-2.0 applies to each file. An unchanged copy keeps its license file. A change to a bitECS file stays MPL-2.0 and public. |

### Vite (Idea)

Facts from the talk. None of these items ranks an option.

| Topic | Fact |
|---|---|
| Entry | Vite uses an HTML file as its entry. `dev.html` becomes that entry. |
| Imports | `import` statements replace the `<script>` list of `dev.html` and the `NEED` list in `js/main.js`. |
| Console | The `G` namespace on `dev.html` is the debug path. Modules must put the parts that Jess reads on `window.G`. |
| Default build | `vite build` writes `<script type="module">` and chunk files that have hashes. A browser blocks module scripts on `file://`. The build runs from a host, so the default output works (decision `2026-12-26-216-hosted-build-only`). |
| Build fixes | `vite-plugin-singlefile` puts all JS and CSS into one `index.html`. An IIFE output with `inlineDynamicImports` gives one classic script, as `js/app.min.js` is now. |
| `tools/build.js` | It writes `index.html`, `js/app.min.js` and `version.json`. A Vite build replaces it or runs inside it. |
| Other files | `sw.js` may list file names to cache. ONBOARDING.md section 3 says that the game has no build step. The `format` script lists globs for the current files. |
| Vendored libraries | Preact, the hooks, htm and signals can move to npm or stay in `js/vendor/`. |
| TypeScript | Vite supports TypeScript. The graph-grammar scripts use `// @ts-check` on plain JS. |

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
| Information | The discard piles, the Buried piles and the board are face up. A player who knows the leader's deck list can count the cards that stay in the leader's draw pile and hand. |
| Reshuffle | Top removal on an empty draw pile shuffles first. Thus the gym card can come back from the discard pile and show on the same removal. |
| Map shape | A coin flip decides a room that has 1 door. When the leader wins the flip, its card is the only placement, and the leader stalls for free. A map that has many 1-door rooms gives the leader more stalls. |
| Each card has a cost | Each played card adds Spawn Level points. Thus a strong player card and a leader card that stalls both raise the monster level of the map. |
| Level sources | Spawn Level points, gym escalation (+1 for each card stage after the gym card) and the respawn counter (+1 for each respawn) all raise monster levels. |
| Facings | Rotation gives 1 facing to the plus and the X, and 4 facings to the corner and the C. |
| Gym position | The player places a gym card that a removal reveals. Thus the player selects where the gym fight sits. |
| Where pockets form | A pocket forms on the inside of a bend in the path of the player. A room that a card puts into the inside corner of an L starts with 2 sides full. |
| Few open doors | A normal card stage fills each empty side of the cleared room when the two sides have cards. Thus a cleared room seldom keeps an open door. |
| No lock | If the player clears every room, the cleared rooms are the full map. A finite map on a grid that has no edge always has empty cells around it. Each empty side is a door. |
| Stacks on empty cells | Adjacency effects from several cards add on one empty cell. The next card on that cell gets the full stack. The leader can put drain on the empty cells next to the likely doors of the player. |
| Pockets stack most | A pocket is in range of up to 8 footprints. A room at the edge of the map has fewer neighbors. |
| Leader rooms | An adjacency effect of the player can land on a leader room. Thus a leader room can pay the player. |
| Farms | Only the leader can make a respawned room. A farm exists only where a leader respawn room is in range of the player's +XP footprints. |
| Toll on the path | A respawned room on the path to the gym costs one more enemy level each time the player clears it. |
| Two fights at once | Chasers from a respawned room can follow the player into a new room. Then the player fights the two groups together. |
| Spawn floor | A spawn modifier below 0 cannot make fewer than 0 enemies. Thus spawn stats stop at 0, and XP and currency go negative. |
| De-level cost | Team level sets max HP (`js/entities/player.js:maxHpAt`) and damage (`G.Stats.attackFactor`). The XP curve is Medium Fast, total n^3 (`G.Stats.xpToNext`). Thus a fixed percentage drain takes more XP late in a run. |
| De-level reroll | The player can go into a -XP room on purpose, lose the last level-up card, and get a new pick. |
| Feel risk: downtime | A card stage has up to 3 picks and 4 response windows after each room. If rooms are short, the card stage can take longer than the fight. |
| Feel risk: walks back | Doors that link back can make long walks through cleared rooms to the gym. |
| Feel risk: small numbers | The player cannot feel +5% XP in a fight. The room may need to show its stack of modifiers. |

Games that use a similar pattern:

| Game | Pattern |
|---|---|
| Loop Hero | The player builds the map from a deck of cards. Each card adds danger and loot, and some tiles change the tiles next to them. |
| Darkest Dungeon | Supplies drain over an expedition before the boss. |
| Hades | A door shows the reward behind it before the player selects it. |
| Halls of Torment | A "Time Remaining" counter shows how near the final boss is. A count of the leader's deck could show the same thing. |
| Islanders | A building scores from the buildings in an area around it. |

## Links to other #130 work (Idea)

- Talk 3, method C (abstract grid): rooms sit on a grid, and links join only grid neighbors. The talk 6 grid uses the same shape.
- The room content model of 2026-12-19 (STATE.md) gives each route a role table: encounter, obstacle, puzzle, gate and boss. A map from cards has no fixed routes. The role tables MAY become the content kinds of room cards.
- The props in `js/world/world.js` (rock, chest, grass, altar, spring, bigchest, trap) MAY become content.
- Fatigue and the Morale panel (#237) MAY be the resources that the leader drains.

## Open

- [Open] The names in the card terminology pass: "card", "pocket" and "board".
- [Open] Can a card also read its neighbors, or does it only put effects on them?
- [Open] Can the player use a de-level to get a new pick, or does a limit apply?
- [Open] A leash distance for chasers.
- [Open] `js/world/world.js` says that flying Pokemon, ghosts and bosses ignore the terrain. Can chasers of those kinds cross walls?
- [Open] The kinds of content, and the contents of action cards.
- [Open] The contents of the leader's deck, and its size for each loop and gym.
- [Open] The weights that the leader uses to skip the gym card.
- [Open] A stuck map: Jess checks it in his sketch.
- [Open] The rule of the onetime scope.
- [Open] Rarity tiers for rolled cards.
- [Open] Where does the leader's deck come from: cards for each leader, a roll from pools for each leader, or a roll from shared pools? docs/specs/glossary.md "Leader principle" says that a person authors each difference of a leader by hand, for each gym.
- [Open] Can an effect that reduces a negative modifier take a total above 0? Which tags does the effect hit?
- [Open] "+10% Common monster spawn" needs a spawn tier. `js/systems/spawner.js` has no Common, Uncommon or Rare tier now.
- [Open] Does a lava puddle still burn a Pokemon that is not a Fire type? In `js/world/world.js`, lava burns in the volcano biome.
- [Open] Does the "Card Stage" prompt of a safe room work one time only? The agent proposes yes.
- Closed 2026-12-28: the ECS library is bitECS 0.4.0, the language is TypeScript, and the build runs from a host. The minimum tests are in `docs/process/test-first.md`.
- [Open] Vite: do Preact, the hooks, htm and signals move to npm or stay in `js/vendor/`?
- [Open] Do Spawn Level points also raise the leader's set level?
- [Open] Does the Spawn Level total carry to the next map?
- [Open] Does a removed card add its Spawn Level points? Does the gym card have points?
- [Open] The room content model of 2026-12-19 uses routes A and B. A map from cards has no fixed routes. What happens to the room content ruling file that STATE.md lists as owed?
