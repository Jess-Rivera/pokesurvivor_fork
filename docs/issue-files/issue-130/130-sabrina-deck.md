# 130: The map and the deck of Sabrina, loop 1 (talk 13)

Design talk between Jess and the AI agent on 2026-12-28 (Claude Code). This file holds the sixth leader deck of the room card method. The talk stopped before the deck. This file is not a spec, and no code uses it.

- **Jess**: Jess said it or agreed to it.
- **Draft**: Jess proposed it as a "what if". It is not a ruling.
- **Idea**: the agent proposed it. Jess did not rule on it.

Each number in this file is a placeholder.

## Who Sabrina is (Jess)

Sabrina is a mix of three things:

- She already saw this fight in a vision.
- She does not like to fight.
- Her gym is a maze of warp tiles.

The agent gave these facts about the source games from memory.

## The Class card: `Sabrina`

The text of the card:

> **Sabrina** (Class, Unique)
> The top card of each deck is face up.
> Each hand is face up.
> If a card effect would make a side discard a card, that card is buried instead.
> The next line applies if a card effect buried a card of your opponent during a card stage.
> One of their Pokemon cannot be the active Pokemon until the map is completed.
> The next two lines apply when an attack would reduce the HP of your active Psychic Pokemon from more than 10 to below 1.
> The attack instead reduces it to 1 HP.
> It swaps with the next Pokemon on your bench that has not fainted and can be the active Pokemon.
> The two lines have no effect if there is no such Pokemon.

| Line | Status |
|---|---|
| Face-up decks and hands | Jess. Only the top card of a deck is face up. |
| The bury line | Jess: it applies to the two sides. Draft: only a card effect triggers it. |
| The locked Pokemon | Draft |
| The save at 1 HP | Jess |
| "And can be the active Pokemon" | Idea. Thus the save cannot swap in a locked Pokemon. |

Rulings about the save (Jess):

- On loop 1, Sabrina has one Pokemon. Thus the save has no effect for her on loop 1. Jess intends this result.
- A heal above 10 HP makes the save ready again.

Effects of the text (Idea):

- The discard at the end of a card stage and the discard of a played card are game rules. They are not card effects, so they do not bury a card.
- The base of a leader deck has no card that makes a side discard. Thus the second half of her deck needs such cards.
- The other side can cancel a discard card.
- "Discard 1 to draw 2" buries a card of the side that plays it. Thus that side pays with a Pokemon.
- The save gives each Psychic Pokemon one more hit. Many small hits and poison are good against it.
- The face-up hands make the boon of the Psychic trainer class useless.
- She has one copy of the card and sees about 15 of her 40 cards. Thus she draws the card on about 38% of the maps, before Scry and Draw.

## The map

- Jess: the map uses warps.
- Jess: a side cannot place a room next to another room.
- The map has almost no level gain, but Sabrina MUST still be a threat (`130-levels-and-xp.md`). Her Class card does not change the fight on loop 1. Thus the threat comes from the map and the deck (Idea).

Effects of the two rules on the current rules (Idea):

| Current rule | Effect |
|---|---|
| A room card goes next to a room that connects to Start. The Gym does too. | The map needs its own rule for the two placements. |
| Adjacency effects | If diagonal cells count as "next to", a footprint cannot get to a room. Then only spill can. If they do not count, a footprint gets to a room only through its corners. |
| Movement between heights | The map has no corridors. Thus height changes only the strength and the reach of a card. |
| Empty cells | Each room blocks the cells around it. Thus a side can take a good cell from the other side. |
| The gauntlet | The links of the warps set the rooms between the player and the Gym. |

## Open

- [Open] Who selects the locked Pokemon: its owner, the other side, or chance.
- [Open] The last usable Pokemon of a side: can the card lock it? If it can, the player can win the Gym on loop 1 with one discard card.
- [Open] The number of locked Pokemon. The text gives one for each card stage, for any number of buried cards.
- [Open] Does a mill from the deck count as a discard?
- [Open] Do diagonal cells count as "next to"?
- [Open] What sets the target of a warp: the side that places the room, a fixed rule, or chance.
- [Open] Does the player see the target of a warp before the player uses it?
- [Open] The size of the board, the heights and the wild Pokemon.
- [Open] How the map pays the player in place of XP.
- [Open] The second half of the deck and the Unique TM card.
- [Open] The points of the Class card (1 level or more) and its drop rate.
