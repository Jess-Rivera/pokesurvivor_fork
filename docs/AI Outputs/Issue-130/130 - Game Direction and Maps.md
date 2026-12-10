# 130: Game direction and maps

Design talk between Jess and Claude Code on 2026-12-09. This file is a record of ideas. It is not a spec, and it changes no rule.

- **Jess**: Jess said it or agreed to it.
- **Idea**: the agent proposed it. Jess did not rule on it.

## The direction (Jess)

The game moves away from the survivor style that has massive hordes. It goes between two groups of games:

| Group | Games |
|---|---|
| Survivor | Vampire Survivors, Brotato, Pokesurvivors |
| Action RPG | Hades, Sworn, Diablo, Caves of Qud |

The original game uses an infinite map. Jess wants specific maps.

## Terms

Jess proposed Run, Map and Room. The agent added Exit and Encounter and made the wording tighter.

| Term | Meaning |
|---|---|
| Run | From Play until the player dies or selects Return Home (this agrees with `GLOSSARY.md`) |
| Map | From Room 1 to the Gym Leader of that map. The gym is not a room. |
| Room | A generated space with a boundary and one or more exits. It holds 0 or more encounters. |
| Exit | The point where one room meets another. It is open, or a key opens it. |
| Encounter | One group of Pokemon, such as 8, 75, or an elite and its pack |

## A run (Jess)

1. The player crosses the rooms to the gym.
2. The player beats the Gym Leader.
3. The player goes out of the door and into the next map. Then the steps repeat.

A run is still time based. A slow player gets a large penalty.

## Two kinds of play (Jess)

| Part | Style | Content |
|---|---|---|
| Overworld and main maps | Diablo | Wild Pokemon, elites, uber-elites |
| Bosses | Hades or Path of Exile | See the next table |

| Boss | Style |
|---|---|
| Gym leader | A duel. The leader is the team of another player, and the AI controls it. |
| Legendary | A Path of Exile boss |

Jess worries that a full Hades structure removes the team dynamic.

## Rooms and fights (Jess)

- The number of enemies changes from room to room. One room can be an easy 8, and another can be a massive 75.
- A fight is a choice. The player can clear a group, or the player can run from it.
- The Encounter AI is a later issue. It decides the specific enemies in each room.

Idea: the map gives only the type of space, such as its size, cover and exits. The Encounter AI reads the space and fills it.

## Camera and exits (Jess)

- The camera stays in the bounds of the room. When the player uses an exit, the camera pans quickly to the next room, as in The Binding of Isaac.
- An exit is not sealed. Pokemon can follow the player into the next room.
- The rooms do not share walls, as in the Tardis. A room can be at any place and have any size.
- The player leaves a room on the east side and enters the next room on the west side. This rule is only between two rooms. Directions have no meaning across the full map.
- Room 1 of a map is static. For example, Room 1 of Viridian Forest is always the same.

Ideas:

- The list of exits is the map. The generator makes each room separately.
- If the player goes back through the same exit, the player is in the room before it.
- Only the map of Sabrina breaks these rules, as in the Lost Woods.
- A floor plan cannot show this map. Thus no minimap shows the location of the gym.
- An enemy that is off the camera cannot hit the player.
- The exits of Room 1 stay the same, but they go to different rooms in each run. A person makes Room 1 by hand.

## The race to the gym (Jess)

- The timer stays. The player races through the maze to find Brock and beat him.
- No arrow points to the gym. The map gives clues.

Ideas:

- The gate escalation (`BOSS-REWORK.md`, section 3f) already gives this pressure. Its 37 s grace period becomes a fair time to cross the map.
- A dead end always holds something, such as a chest, an elite or a rare catch.
- The player arrives fast with a weak team, or late with a strong team and a stronger leader.

## Clues: the gym changes the land near it (Idea)

Jess ruled only that the map gives clues. The table holds ideas for each leader.

| Leader | Clue near the gym |
|---|---|
| Brock | More rock and gravel, less grass, Geodude in place of Pidgey |
| Misty | All streams go to her gym |
| Lt. Surge | Power lines and a louder hum |
| Erika | More flowers |
| Koga | Thick mist and more traps |
| Sabrina | Her clues are false |
| Blaine | Warm ground, then cracks, then a glow |
| Giovanni | Rocket grunts on guard |

A clue must be large, because the player reads it during a fight.

## Rooms and paths

Jess:

- For the prototype, the optimal path has 7 encounters. Later, the Encounter AI changes this number. The target range is 7 to 14.
- The map grows from the optimal path. Side passages, chests, elites and uber-elites go around it.
- Most rooms have one or more exits, and some rooms have 3. The map has many connections, as in a Souls game or a good Metroidvania.
- The map rarely feels like a straight line, although the program knows the optimal path.
- Branches connect the long path and the optimal path. Dead ends hang from each path.
- Secrets are good, because they make a player feel smart.
- An encounter has more than one solution. The player can fight, sneak or skip.
- The player can sneak only after manual aim with the mouse exists (#175).

Ideas:

- Loops let the player kite a large group. A dead end is thus a danger, and it is a good place for an uber-elite.
- A sign of a secret always has the same meaning. For example, a cracked rock always hides something.
- Other solutions: frighten weak Pokemon, make two groups fight, or defeat the leader of a pack.
- Easy shortcuts: a ledge that goes one way, or a chest that the player sees across a river.

## The key ring (Jess)

- A Pokemon is a key. Its type opens a secret or a shorter path.
- The player must control that Pokemon to use its key. For example, the player swaps to Magikarp to cross the pond.
- The map ignores the team of the player. The player plans the team before the run.
- A path to the gym is always open with no key. The optimal path can need a key.
- The player learns the locks of a map from repeated runs, as in a Souls game.

Ideas:

- The 7 to 14 range fits the keys. The player passes 7 rooms with all keys and 14 rooms with none.
- The player learns the place and not the path, because the layout changes in each run.
- The player always sees a locked path from the open path. A secret is the exception.

| Type | Possible key (Idea) |
|---|---|
| Water | Cross a pond |
| Rock, Fighting | Break a cracked wall |
| Flying | Go to a high ledge |
| Ghost | Pass a false wall |
| Grass | Open a thicket |

## Example map (Idea)

The lines show which exit goes to which room. They do not show locations. Jess asked for the branches between the paths and the dead ends.

```
                          *                       *
                          |                       |
          *       D ----- E ----- F       J ----- K ----- L
          |       |               |       |               |
  A ----- B ----- C               G - H - I               M
  |               |               |       ^               |
  |               |               |       | ledge         |
  1 ~~~~~ 2 ----- 3 ----- 4 ------+       |               |
  |               |       #               |               |
START             *       5 --------------+               |
                          |                               |
                          6 --------------- 7 ------------+
                          |                 |
                         UBER             BROCK
```

| Sign | Meaning |
|---|---|
| 1 to 7 | The optimal path |
| A to M | The long path |
| `~` | A pond (Water key) |
| `#` | A cracked wall (Rock or Fighting key) |
| `*`, UBER | A dead end |

| Keys | Rooms to Brock |
|---|---|
| Water and Rock | 7 |
| Rock only | 9 |
| Water only | 12 |
| None | 14 |

## Place sheet: Viridian Forest (Idea)

| Frequency | Content |
|---|---|
| Always | A pond that makes the trip shorter (Water), a dark middle, more rock near Brock |
| Usually | A cracked wall near the end (Rock or Fighting), one very large room, an uber-elite at a dead end |
| Rarely | A thicket that hides a secret grove |

## Art (Jess)

The art pack is `ERW - Grass Land 2.0 v2.1`, in `assets/tileset/_not-shipped/`. Jess rejected the Shady Forest set. Git ignores this folder, so it is only on the home machine.

Facts about the pack:

- A tile is 32 px. This is the size of a tile in the game world.
- It has cliffs of two heights, dirt, gravel, stone, sand, rivers, tall grass, trees, rocks, bridges, chests and shrines.
- Its Tiled files (`.tsx`) hold the rules for the tile edges. A script can read them, so Jess does not use Tiled.
- It has no cracked wall.

Risks:

- The game draws a Pokemon at double size. Thus a Pokemon can look less fine than the ground.
- The repo is public, and the agent found no license in the main pack folder. Read the terms of the pack before a commit of its art.

Idea: trees are the maze walls in the forest. Near Brock, cliffs replace the trees.

## Map generation

Jess:

- Each run gets a fresh version of a map.
- The order of work is generation first, then the map in the game, then spawns.
- Wave Function Collapse (WFC) is a method to explore.
- Jess asked if the heightmap work in `tools/out` can help. Jess will think about this.

### Methods on the table

Jess did not select a method.

| Method | Good for | Weak point |
|---|---|---|
| WFC | Land that looks correct near each tile | It does not control the full map. The edge rules of the pack already do part of its work. |
| Heightmap (`tools/gen_heightmap.py`) | The shape of a room: water, cliffs and ramps | Its landforms are larger than one screen |
| Cyclic generation (Unexplored) | A room plan with loops and soft locks | Jess does not feel strongly about it |

### The heightmap script

The script makes a map of 1024 by 1024 tiles. A screen is about 24 by 14 tiles. The script already makes these items:

- Water and 7 levels of land
- Ramps between the levels
- A test that the player can walk to the connected land
- A start location

Ideas to use it:

1. Cut rooms from the large map. This is best for very large rooms.
2. Run the script for each room, with smaller landforms (`--min-feature`).
3. Make the land higher in each room nearer to Brock.

### Cyclic generation in the game Unexplored

Source: Boris the Brave, "Dungeon Generation in Unexplored" (https://www.boristhebrave.com/2021/04/10/dungeon-generation-in-unexplored/).

1. It starts with an empty grid of 5 by 5 nodes.
2. It puts a start, an end and one large loop on the grid.
3. It selects one of 24 major cycle types. The type tells how the two sides of the loop differ.
4. It adds minor cycles, which are short detours.
5. It adds dead ends, and then it moves some nodes.
6. It selects the locks, puzzles, doors, enemies and treasure.
7. It changes the nodes into tiles and makes rough edges.

A hard lock stops the player. A soft lock only helps.

## Open

- [Open] What does the heightmap do? Jess will think about this first.
- [Open] Which method makes the room plan, and does the project need WFC?
- [Open] What was "Fact 2" about map generation? Jess forgot it. It was not about the last room.
- [Open] Does the time penalty reset after each gym, or does it last for the full run?
- [Open] What makes the maze walls: trees, cliffs, or the two together?
- [Open] Does the new direction change the order "PixiJS (#256) before tilesets (#8)"?
