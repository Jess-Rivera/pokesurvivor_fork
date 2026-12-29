# Glossary: world

The game's own language for this area. The index and the rules of the glossary are in docs/specs/glossary.md.

## Terms

**Board**:
The grid of cells of a map. The player sees it in the Card Phase.

Rule: docs/specs/world/map-cards.md section 4

**Cell**:
One square of the board. It holds one room at most.

_Avoid_: tile (for a square of the board)

Rule: docs/specs/world/map-cards.md section 4

**Room**:
The place in a cell where the player fights. The player sees it in the Fight Phase.

Rule: docs/specs/world/rooms.md

**Tile**:
One square of 16 x 16 art pixels in a room.

_Avoid_: cell (for a square of a room)

Rule: docs/specs/world/rooms.md

**Ground level**:
The z of the floor on one tile of a room. It is not the height of a cell.

Rule: docs/specs/world/rooms.md

**Map Card**:
A Room, Action, Response or Class card that the player or the Gym Leader plays in a Card Phase. The text of a Map Card can use only "card".

_Avoid_: room card (for all four types)

Rule: docs/specs/world/map-cards.md section 8

**Level-Up Choice**:
The upgrade that the player picks at a level-up. The current game shows it as a card (Cards Taken, Card Reroll).

_Avoid_: level-up card

Rule: docs/specs/world/map-cards.md section 3

**Patience**:
The score of a map that the game compares with the energy that the player spent. The result moves the level of the leader.

Rule: docs/specs/world/map-cards.md section 3

**Base room**:
The Common room card that has a normal fight and no text.

_Avoid_: blank room

Rule: docs/specs/world/map-cards.md section 10

**Empty room**:
A room that the game adds on the path to the Gym. It has no fight, no reward and no effect.

Rule: docs/specs/world/map-cards.md section 9

**Level Lock**:
The moment after the Gym call when the leader level and the player level stop. It is not the cards Lock One and Lock Two.

_Avoid_: the lock

Rule: docs/specs/world/map-cards.md section 3

**Door Lock**:
The closed doors of a room that the player did not clear before. They open after the last wave.

_Avoid_: the lock

Rule: docs/specs/world/map-cards.md section 4

**Card Phase**:
The part of a map in which the player and the Gym Leader play Map Cards. A map has 3 at most.

_Avoid_: card stage

Rule: docs/specs/world/map-cards.md section 7

**Fight Phase**:
The part of a map in which the player explores and clears rooms. One follows each Card Phase.

_Avoid_: fight stage

Rule: docs/specs/world/map-cards.md section 1

**Sealed cell**:
A cell at height -2. No adjacency effect goes in or out.

Rule: docs/specs/world/map-cards.md section 5

**Entombed**:
The state of a Pokemon that Rock Tomb sends to the bench. It cannot return until the Gym ends.

_Avoid_: sealed

Rule: docs/issue-files/issue-130/130-brock-deck.md "Rock Tomb (Jess)"

**Curseboon**:
A boon and a curse that come together. The player sees the word in the game.

Rule: docs/specs/world/map-cards.md section 6

**Class**:
A type of Map Card. It gives a strong Curseboon that changes the game until the player beats the leader.

Rule: docs/specs/world/map-cards.md section 8

**Unique**:
The highest rarity of a Map Card. A deck has one copy of a Unique card at most.

Rule: docs/specs/world/map-cards.md section 8

**Start**:
The room where the map starts. It has a fight.

_Avoid_: start room

Rule: docs/specs/world/map-cards.md section 1

**Center**:
The middle cell of the footprint of a room card, and the effect on that cell.

_Avoid_: main effect

Rule: docs/specs/world/map-cards.md section 8

**Deck**:
The 40 to 60 Map Cards that a side brings to a map.

Rule: docs/specs/world/map-cards.md section 8

**Draw pile**:
The cards of the deck that a side did not draw yet.

_Avoid_: draw deck

Rule: docs/specs/world/map-cards.md section 8

**Link**:
A corridor between two rooms that are next to each other. A room has 4 links at most.

Rule: docs/specs/world/map-cards.md section 4

**Portal**:
The connection between two cells on the map of Sabrina.

_Avoid_: warp

Rule: docs/specs/world/map-cards.md section 4

**Map level**:
The level that the timer raises until the Level Lock.

_Avoid_: timer level

Rule: docs/specs/world/map-cards.md section 3

**Bonus cell / cell bonus**:
A cell of the board that has a bonus / the bonus on that cell.

Rule: docs/specs/world/map-cards.md section 6

**Pokebox Terminal**:
The building that lets the player bring a Pokemon from the Pokebox into the run.

_Avoid_: PokeBox (for the building)

Rule: docs/specs/world/map-cards.md section 4
