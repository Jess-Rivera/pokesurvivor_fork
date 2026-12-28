# 130: The map and the deck of Sabrina, loop 1 (talk 13)

Design talk between Jess and the AI agent on 2026-12-28 (Claude Code). This file holds the sixth leader deck of the room card method. It is not a spec, and no code uses it.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

Each number in this file is a placeholder.

## Who Sabrina is (Jess)

- She already saw this fight in a vision.
- She does not like to fight. She offers the player a way out again and again.
- Her gym is a maze of warp tiles.
- If the player refuses each offer, she fights at full strength, also on loop 1.

The agent gave the facts about the source games from memory.

## The map (Jess)

- The board is 10 x 10. Each height is 0.
- When the game makes the map, each cell gets 3 or 4 portals to other cells. A portal works in the two directions. It counts as one of the portals of each of its two cells.
- The portals of a cell show (the linked cells glow) when a room is on the cell.
- A portal works only if the two linked cells have rooms.
- A side can place a room only on a cell that is linked to a room on the board. Thus "next to a room" means "linked to a room" on this map.
- A room cannot touch another room, also not at a corner.
- The Gym ignores the rules of the map. Empty rooms can connect it to the map (`docs/specs/world/map-cards.md`, "Empty rooms"). Planned Encounter sets a different cell.
- A card that moves a room can move it only to a legal cell. The room MUST stay linked.
- Sabrina knows all portals. The player knows only the portals that show.
- The rooms have very few wild Pokemon. 70% are Psychic and 30% are locals.

Idea: two linked cells do not touch each other, because they could not have rooms at the same time.

Pokemon for the two groups (Idea):

| Group | Common | Less common |
|---|---|---|
| Psychic | Abra, Drowzee, Slowpoke, Exeggcute | Kadabra, Hypno, Mr. Mime, Jynx |
| Locals | Pidgey, Meowth, Growlithe, Vulpix | Mankey, Machop, Hitmonlee, Hitmonchan |

Results of a simulation of 1,500 random maps (10 x 10, 3 or 4 portals):

| Measure | Result |
|---|---|
| Rooms before no legal cell remains | 15.4 on average |
| Maps that have no legal cell before 10 rooms | 1% |
| Legal cells at the start, after 3 rooms and after 6 rooms | 3.5, 6.1 and 6.3 |

Effects of the rules (Idea):

- The adjacency effects do nothing on this map, because rooms cannot touch and spill needs a drop.
- The height does not change a card on this map.

## The Class card: `Sabrina` (Jess)

> **Sabrina** (Class, Unique)
> The top card of each deck is face up.
> Each hand is face up.
> If a card effect would make a side discard a card, that card is buried instead.
> The next line applies if a card effect buried a card of your opponent during a Card Phase.
> Your opponent chooses one of their Pokemon. It cannot be the active Pokemon until the map is completed.
> The next two lines apply when an attack would reduce the HP of your active Psychic Pokemon from more than 10 to below 1.
> The attack instead reduces it to 1 HP.
> It swaps with the next Pokemon on your bench that has not fainted and can be the active Pokemon.
> The two lines have no effect if there is no such Pokemon.

- The first three lines apply to the two sides.
- The lock can apply to the last Pokemon that can fight. The result is the same as for Rock Tomb (`130-brock-deck.md`): that side loses.
- On loop 1, Sabrina has one Pokemon. Thus the save at 1 HP has no effect for her. Jess intends this result.
- A heal above 10 HP makes the save ready again.
- The discard at the end of a Card Phase and the discard of a played card are game rules. They are not card effects.
- Idea: the text gives one lock for each Card Phase, for any number of buried cards.

## The deck (Jess)

The plan of the deck: attack the hand of the player, so that the player must pass and the map stays small. Sabrina MUST select the time of her Gym call herself. A forced pass gives her one more card, but not a Gym call.

This deck does not use the base of 19 cards.

| Card | Type | Rarity | Copies |
|---|---|---|---|
| Puzzle Room | Room | Common | 6 |
| Draw 1 | Action | Common | 4 |
| Your opponent discards 1 card | Action | Uncommon | 3 |
| Your opponent discards 2 cards | Action | [Open] | 3 |
| Your opponent discards 3 cards, then draws 1 card | Action | [Open] | 2 |
| Astral Projection | Room | Rare | 5 |
| Turn Around | Response | Rare | 2 |
| Accept Defeat | Response | Rare | 3 |
| Bring Back | Action | Rare | 2 |
| Final Offer | Action | Rare | 3 |
| Calm Mind | Action | Rare | 1 |
| Skill Swap | Action | Rare | 2 |
| Trick Room | Room | Legendary | 1 |
| Planned Encounter | Room | Legendary | 1 |
| Psywave | Action | Unique | 1 |
| Sabrina | Class | Unique | 1 |
| **Total** | | | **40** |

For each discard card, the opponent chooses the cards.

### Puzzle Room (Jess)

> **Puzzle Room** (Room, Common)
> This room has no wild Pokemon.
> This room has 1 random puzzle.
> No portal in this room works until the puzzle is solved.
> You can get a hint for the puzzle. Your active Pokemon loses 1/3 of its max HP, rounded up.
> If a hint makes a Pokemon faint, the puzzle is solved.
> The next line applies if the timer ends while you are in this room and the puzzle is not solved.
> Your active Pokemon faints, and the puzzle is solved.

- The room gives no XP. A solved puzzle only opens the portals.
- A wrong answer costs only time.
- The puzzle can be each of these 14. The list comes from the graph grammar work of Jess (`populate info.xlsx` in the workbench). Only the puzzles come from there, not the rules.

| Group | Puzzles |
|---|---|
| Logic | Sliding Blocks, Lights Out, Simon Says pillars |
| Type knowledge | Type Totems, Pokemon-type offerings, Elemental Immunity Elite and Plates |
| Movement | Obstacle Course, Falling floor hidden path, Knockback Nightmare, Timed Detonating Chests |
| Team check | Evolutionary Stage Plates, Dual Type Altar, Stat Threshold Altar |
| No group | Environmental interaction |

### Astral Projection, Planned Encounter and Trick Room (Jess)

> **Astral Projection** (Room, Rare)
> This room can be placed on a cell that is not linked to a room on the board.
> Until this room connects to Start, only Astral Projection and Planned Encounter can be placed on its linked cells.
> This room has 3 wild Pokemon.
> The next line applies when this room is placed and at least 3 Astral Projections are on the board.
> You may search your draw pile for Planned Encounter and put it into your hand. Then shuffle your draw pile.

> **Planned Encounter** (Room, Legendary)
> This card cannot be discarded from your hand.
> This room must be linked to Astral Projection or to a room that connects to Start.
> The Gym can only be placed in this room. It replaces this room.
> The next two lines apply when the Gym is placed and this room does not connect to Start.
> Each room except Start gains 1 portal to a random Astral Projection that connects to this room.
> If no other room connects to Start, Start gains the portal too.

> **Trick Room** (Room, Legendary)
> In this room, the cooldown of each move is 10 seconds minus its normal cooldown, and at least 0.5 seconds.
> When this room is placed, you may search your draw pile for Planned Encounter and put it into your hand. Then shuffle your draw pile.

- Sabrina plays the map backwards. She makes a branch that the player cannot get to, and she sets the cell of the Gym there.
- Idea: Astral Projection obeys the rule that rooms cannot touch.

### Turn Around (Jess)

> **Turn Around** (Response, Rare)
> Play this card when your opponent places a room.
> That room gains: "When this room is cleared, the player teleports to Start."

### Accept Defeat, Bring Back and Final Offer (Jess)

> **Accept Defeat** (Response, Rare)
> Play this card when your opponent plays an Action or Response card.
> Your opponent may choose one *offer*. The offer replaces the play of that card.
> If your opponent chooses nothing, you may search your draw pile for a card and put it into your hand. Then shuffle your draw pile.

> **Bring Back** (Action, Rare) *Consumable*
> When your last Pokemon would faint, choose one of your Pokemon. It is revived at full HP with no statuses, and the Gym does not end.

> **Final Offer** (Action, Rare) *Consumable*
> When your active Pokemon would faint, your opponent may choose one *offer*.
> If they choose nothing, your Pokemon stays at 1 HP instead.
> If Bring Back revived it on this map, it is revived at full HP with no statuses instead.

The offers are the same on the two cards. The opponent can only choose an offer that they can do in full. The full text goes on each card.

| Offer | Result |
|---|---|
| Remove all common and uncommon cards from their deck for the rest of the run | The map is completed |
| Remove half of the rare cards from their deck, rounded up, for the rest of the run | The map is completed |
| Remove 2 legendary cards from their deck for the rest of the run | The map is completed |
| Remove 1 unique card from their deck for the rest of the run | The map is completed |
| End the run | The PokeCoin earned in this run is doubled |

- An offer skips Sabrina. The player does not beat her, so the player gets no badge and no Gym rewards.
- An offer can make a deck smaller than 40 cards.

> ***Consumable***: This card puts 1 tag on your side until the map is completed. When its condition is met, 1 tag is used. Each faint uses only 1 tag.

- A faint always uses a Bring Back tag before a Final Offer tag, if the two can apply.
- On loop 1, her one Pokemon can have 6 full HP bars at most: 1, then 2 from Bring Back, then 3 from Final Offer. Jess accepts this number.

### Calm Mind, Skill Swap and Psywave (Jess)

> **Calm Mind** (Action, Rare)
> Choose Planned Encounter on the board, or the Gym. You can choose the Gym before it is on the board.
> In that room, the cooldowns of your revived Pokemon are reduced by 50%.
> If the Gym replaces that room, the Gym keeps this effect.

> **Skill Swap** (Action, Rare)
> Look at your opponent's hand. You may play a card from it for 0 energy, as if it were your own.
> You cannot play a Class card this way.
> That card then goes to its owner's discard pile.

> **Psywave** (Action, Unique)
> Until the map is completed, the first attack that your active Pokemon uses after each revive deals 100% more damage.

The agent added the early choice of the Gym to Calm Mind. It also added the look at the hand and the discard line to Skill Swap (Idea).

## Open

- [Open] The names and the rarities of the discard cards.
- [Open] Does a mill from the deck count as a discard?
- [Open] The name of the Consumable tag. "Tag" already means a word on a card, for example `extra-play`.
- [Open] The number of wild Pokemon in a normal room of this map. Astral Projection has 3.
- [Open] The rules of each puzzle.
- [Open] The energy cost of the Class card and its drop rate.
- [Open] The energy cost of each card.
