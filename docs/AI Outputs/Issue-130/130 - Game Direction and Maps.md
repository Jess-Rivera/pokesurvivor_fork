# 130: Game direction and maps

Design talks between Jess and the AI agents: talk 1 on 2026-12-09 (Claude Code), talk 2 on 2026-12-10 (Amazon Quick) and talk 3 on 2026-12-11 (Amazon Quick). This file is a record of ideas. It is not a spec, and it changes no rule.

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

## Talk 2: height, stairs and the room graph (2026-12-10)

Design talk between Jess and the PokeSurvivor agent in Amazon Quick. The labels **Jess** and **Idea** have the same meaning as above. Jess made no final call in this talk. Each Jess item is the current direction, and it can change.

### Height (Jess)

- Height is real gameplay. Each level of land is a gameplay level, not only art.
- High ground gives an advantage. Jess did not select the type of advantage.
- Enemies obey the same stair rule as the player.
- Jess wants each item in this list:
  - Discrete levels
  - One-way ledges
  - High ground and line of sight
  - Bridges
  - A continuous height (z) for jump arcs, shadows and lob shots

Ideas:

| Idea | Note |
|---|---|
| Discrete levels | Each tile and each entity has a level number. Collision checks one level only. A stair tile changes the level. Zelda: A Link to the Past and the GBA Pokemon games use this pattern. |
| About 3 levels in one room | The Level Design Book advises 3 floor planes or fewer in one area of a map. |
| Enemy mobility at ledges | Hades gave each Asphodel enemy its own way to cross the lava, in place of more bridges. A Pokemon can hop down a ledge or burrow. |
| Types of advantage | Cover, range, damage or sight. A design can use more than one. |

### Facts about the art pack (Jess)

- The ERW pack has stairs, ramps and bridges in all four directions.
- The raw pack has no shading. The shading in the mockup of the artist is only a demonstration.
- The art uses an oblique 3/4 view. In the mockup, a south cliff face is about 3 tiles tall (the agent measured 90 to 95 px). A north edge is about 1 tile. Thus a south stair is long, and a north stair is short.

### Stair speed (Jess)

- Climb time is a tuning value. The default is 1.0x. At 1.0x, a stair tile is the same as a floor tile.
- At 1.0x, a climb from the south takes about 3 tiles of walk, and a climb from the north takes about 1 tile.

The talk compared these systems (Idea):

| System | Example game | Climb time north and south |
|---|---|---|
| Stairs are floor | Pokemon Emerald | Different (3 to 1) |
| Flat stair slowdown | FireRed and LeafGreen, A Link to the Past | Different, and the gap gets larger |
| Speed for each stair type | None found | Same |
| Logic grid apart from the art grid | None found | Same |
| Constant-time hop | GBA Pokemon ledges, CrossCode | Same |
| Symmetric stair art | None found | Same |

The 1.0x default is the first row. A value below 1.0x gives the second row.

### Renderer and light (no direction yet)

- Jess wants dynamic lights at a low cost. Jess did not select a renderer.
- The options are Canvas 2D (the current renderer), Pixi and three.js.
- Idea: a light layer gives dynamic light in each of the three options. The game draws the world. Then it draws the lights into a second texture, and multiplies that texture over the world.

### Map generation: the room graph (Jess)

- The heightmap generator (`tools/gen_heightmap.py`) is on hold for now.
- A map is a graph of nodes. A room has no location, and it does not fit a layout. The Tardis rule of talk 1 stays.
- Jess leans to constraint satisfaction (CSP). A solver finds a map that obeys the rules in the next table.
- The solver finds the optimal path. The generator does not put down a set chain first.
- Jess also suggested a second WFC pass inside each room. The talk did not continue on that topic.

| ID | Rule (Jess) |
|---|---|
| G1 | Each gym map has one Start node and one Gym Leader node. |
| G2 | The Start node has 1 link. The Gym Leader node has 1 link. |
| G3 | N is the length of the optimal path when the player has the path key. Each gym has a constant N. The generator does not roll N. |
| G4 | N increases by the same amount in each loop. The step is a tuning value. The first value is 1.5x, thus each loop adds 0.5 of the loop 1 value. |
| G5 | The optimal path has at least one lock. A lock is on a link, not on a room. |
| G6 | Each link on the optimal path between the first link and the last link has a bypass loop. Thus each of those links can hold the lock. |
| G7 | A route to the gym is always open when the player has no key. That route is longer than N. The lock location changes from map to map, thus the cost of the detour changes too. |
| G8 | A route shorter than N is rare. A key always opens that route. |
| G9 | A key that goes around the path lock is a high difficulty key. A key that the player uses in addition to the path key can be a lower difficulty key. |
| G10 | Off the optimal path, there is one type of branch: a wrong turn. A wrong turn has a variable length. A map has short and long wrong turns. |
| G11 | Most wrong turns longer than 2 rooms loop back to a room near the optimal path. Some loop back onto the path. |
| G12 | Jess permits links between regions. G8 applies to them. |
| G13 | The target is about 2.6 to 2.7 links for each room. A small map (N = 7 or 8) can have fewer. |
| G14 | A loop has 12 maps: 8 gyms, then the Elite Four. The Elite Four is one large map that holds all four members as bosses. The player can fight them in any order. |

Jess put the Elite Four aside as a special case for the generator.

Example for G4 (Brock, loop 1 N = 7):

| Loop | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| N | 7 | 10.5 | 14 | 17.5 | 21 |

Ideas for the solver:

| Idea | Note |
|---|---|
| Loop count | Loops = links minus rooms plus 1. A tree has 0 loops. |
| Lock check (G5, G7) | Remove the locked link. The Gym Leader node stays reachable. A link that has no loop around it can never hold a lock. |
| Shortcut check (G8) | Remove each shortcut link. Then no room on the optimal path is nearer to the gym than its distance along the path. |
| Key tier check (G9) | Remove the link of the path lock. If a route through a shortcut still gets to the gym, the shortcut key is high difficulty. |
| Room count as an output | Rooms = N plus the detour plus the wrong turns. Then no roll can be too small. |
| Wrong turn controls | The number of forks on the path, the length of each wrong turn, and the room where it ends. |

### Room count (open)

The extra rooms are not only side content. They make the maze race to the gym (Jess). Jess tried two ideas:

1. Each gym has its own range. Each range is a bit larger than the range before it, and the ranges overlap. Loop 2 gym 1 has about the size of loop 1 gym 8 or 9.
2. Each loop has one range, and the gym number weights the roll from low to high.

Idea 2 has a problem. A late gym can roll near the bottom of the range. That roll can be smaller than N plus the detour of that gym, and then the solver cannot make the map. Jess stopped at that point.

### Example sketch (Jess)

Jess drew this graph. The agent assumes that room 0 is the Start node and room 7 is the Gym Leader node. Thick lines show the optimal path. The dotted line shows the lock in the example of Jess.

```mermaid
graph TD
  n0((0 Start)) === n1((1))
  n1 === n2((2))
  n2 === n3((3))
  n3 -. lock .- n4((4))
  n4 === n5((5))
  n5 === n6((6))
  n6 === n7((7 Gym))
  n1 --- n9((9))
  n9 --- n10((10))
  n10 --- n2
  n10 --- n18((18))
  n18 --- n19((19))
  n19 --- n24((24))
  n24 --- n32((32))
  n1 --- n8((8))
  n8 --- n25((25))
  n25 --- n29((29))
  n29 --- n33((33))
  n33 --- n8
  n8 --- n30((30))
  n30 --- n31((31))
  n31 --- n3
  n33 --- n28((28))
  n28 --- n12((12))
  n31 --- n12
  n12 --- n26((26))
  n26 --- n11((11))
  n11 --- n3
  n3 --- n17((17))
  n17 --- n20((20))
  n20 --- n21((21))
  n21 --- n23((23))
  n23 --- n4
  n23 --- n35((35))
  n4 --- n14((14))
  n14 --- n15((15))
  n15 --- n13((13))
  n13 --- n6
  n5 --- n22((22))
  n22 --- n6
```

The sketch has 33 rooms and 40 links, thus 8 loops and about 2.4 links for each room. N is 8, and no route is shorter. The example of Jess puts the lock on the link 3 to 4. Then the route that has no key is 0, 1, 2, 3, 17, 20, 21, 23, 4, 5, 6, 7 (12 rooms, 1.5x N).

Each other link that can hold the lock:

| Locked link | Detour | Extra rooms |
|---|---|---|
| 1 to 2 | 1, 9, 10, 2 | 2 |
| 2 to 3 | 1, 8, 30, 31, 3 | 2 |
| 3 to 4 | 3, 17, 20, 21, 23, 4 | 4 |
| 4 to 5 | 4, 14, 15, 13, 6 | 2 |
| 5 to 6 | 5, 22, 6 | 1 |

Jess kept G1 and G2 from the sketch. The other patterns of the sketch are accidents of the drawing.

### Sources (talk 2)

| Source | Fact |
|---|---|
| The Level Design Book, "Verticality" (https://book.leveldesignbook.com/process/layout/flow/verticality) | Most maps use 3 floor planes or fewer in one area. |
| Kotaku, "Hades' Level Design Is Less Random Than It Seems" (https://kotaku.com/hades-level-design-is-less-random-than-it-seems-1845254545) | Supergiant gave each Asphodel enemy its own way to cross the lava. |
| PoE Wiki, "Projectile" (https://www.poewiki.net/wiki/Projectile) | Airborne projectiles go up and down cliffs. Ground projectiles stop at the terrain. |
| ALttP Speedrunning Wiki, "Stair Drag" (https://alttp-wiki.net/index.php/Stair_Drag) | Link walks at 1.5 px for each frame, and at about 0.69 px on stairs. |
| CrossCode, "Why do we use auto jump" (https://www.moddb.com/games/crosscode/news/crossquestion-why-do-we-use-auto-jump-in-crosscode) | A small number of height layers that do not change keeps the fight mostly 2D, because the player can read it. |
| PokeCommunity, sideways stairs for pokeemerald (https://www.pokecommunity.com/showthread.php?p=10175673) | FireRed and LeafGreen make the player slower on stairs. |

## Talk 3: the room graph lab (2026-12-11)

Design talk between Jess and the PokeSurvivor agent in Amazon Quick. The labels **Jess** and **Idea** have the same meaning as above.

### The lab (Jess)

- The first generator puts down only rooms and links. Later work adds locks, keys and the other G rules.
- The lab is two files in `tools/`, thus they do not ship:

| File | Job |
|---|---|
| `tools/map-graph.js` | The generator. It uses a seeded source (mulberry32). It loads in the browser and in Node. |
| `tools/map-graph.html` | The page. It draws one map with the vendored Cytoscape (`tools/vendor/cytoscape.min.js`, MIT license). |

- N is the number of nodes on the optimal path. N includes Start and Gym. In the sketch of talk 2, N is 8.
- The generator lays the optimal path as a chain of N nodes. Then it grows branches.
- At each step, a branch rejoins a room (a loop) or adds one more room. At the length cap, the branch stops as a dead end.
- A branch can leave or rejoin each room except Start and Gym. Thus loops can grow on loops, and G2 stays true.
- The generator does not reject a link that makes a route shorter than N. G8 and G9 permit a shortcut, and a later lock pass puts a key on it.
- The optimal path uses `color.green.base` (the board name is `color.baseGreen.base`).
- All other rooms and links use `color.attack.status.base` (the board name is `color.attackStatus.base`). A shortcut has the branch color.
- The page controls are N, Seed, Branches, Rejoin chance, Length cap and Regenerate.
- The stats line shows rooms, links, loops, links per room, the shortest route and the number of shortcut links. It does not show the number of crossings.
- Only the lab draws the graph. The game uses only the graph data, because the camera shows one room and no minimap exists.

Results at the default values (N 8, 6 branches, rejoin chance 0.6, length cap 4, 60 seeds):

| Rooms | Links per room | Loops | Shortcut links |
|---|---|---|---|
| 17.6 | 2.57 | 5.9 | 3.4 |

Links per room is near the G13 target (2.6 to 2.7). Most maps have a shortcut.

### Layout: readable, not zero crossings (Jess)

- Jess wants a map that a person can read. One or two crossings are acceptable.
- Jess found a rule for a straight optimal path: a branch that encloses more of the path goes further out.
- The agent made the rule more exact. The nesting of two arcs on one side sets their order. The length of a span does not:

| Two arcs on one side | Result |
|---|---|
| One arc encloses the other arc | The outer arc goes one level further out. |
| The spans do not touch | No order. The two arcs can stay near the path. |
| The spans interleave | The arcs cross. One arc goes to the other side. |

The page layout:

1. The optimal path is one straight line.
2. Each branch is an arc above or below the line. A branch goes on the side where fewer arcs interleave it.
3. An arc goes one level further out than the deepest arc that it encloses.
4. The page flips one arc at a time to the other side. It keeps a flip that lowers the readability cost.

| Problem in the drawing | Cost |
|---|---|
| Two links cross | 1 |
| A link crosses a room that it does not touch | 3 |
| Two rooms overlap | 5 |

Results of the page layout (300 seeds for each row):

| Settings | Mean crossings | Maps with 0 crossings | Links through a room | Overlaps |
|---|---|---|---|---|
| Default values | 2.4 | 15% | 1.2 | 0.01 |
| 8 branches, length cap 6 | 5.2 | 2% | 2.2 | 0.03 |
| N 14, 12 branches | 10.6 | 0% | 3.0 | 0.02 |

### Hand layouts (Jess)

Jess moved the rooms by hand on four seeds. On each seed, the hand layout had the minimum number of crossings. The page did not.

| Seed | N, branches, rejoin chance, length cap | Page | Jess |
|---|---|---|---|
| 289285506 | 8, 8, 0.6, 6 | 2 | 0 |
| 1301368788 | 8, 8, 0.6, 8 | 7 | 0 |
| 1434239873 | 8, 8, 0.6, 8 | 6 | 0 |
| 21 | 8, 8, 0.6, 8 | Not measured | 1 |

Facts from the hand layouts:

- On seed 1434239873, Jess put room 9 above the path and room 10 below the path. The link from 9 to 10 goes around the Gym.
- The wrap is possible because Start and Gym have one link each (G2). Thus the area above the path and the area below the path join at each end of the path.
- One wrap fits at each end. A second wrap must cross the first wrap or go inside it.
- A page arc cannot go to the two sides, and it cannot wrap around an end.
- The page searches only its arc model. Jess uses moves outside the model: a branch on the two sides, a hub room in open space, and one large outer loop.

### Flat maps (facts)

- A planar map has a drawing with no crossings.
- The agent tested 200,000 seeds at N 8, 8 branches, rejoin chance 0.6 and length cap 8. Of these maps, 73,342 (37%) are not planar. Thus each drawing of those maps has a crossing.
- Seed 21 is the smallest of those maps (16 rooms, 23 links). It holds a K3,3: rooms 4, 11 and 12 connect to rooms 3, 6 and 8 by routes that share no room.
- Thus each drawing of seed 21 has 1 or more crossings. The hand layout of Jess has 1 crossing, the minimum.
- The two known drawings of seed 21 with 1 crossing put the crossing on the optimal path. The agent did not look for a drawing with the crossing off the optimal path.

### Layout methods (facts)

| Method | Job | Guarantee | Note |
|---|---|---|---|
| Boyer-Myrvold, or the left-right test | Tests if a map is planar. It gives the order of the links around each room, or a K5 or a K3,3. | Exact, linear time | Hard to write. The agent used the left-right test of networkx (Python) on seed 21. |
| Demoucron-Malgrange-Pertuiset (DMP) | The same job | Exact, O(n²) | Shorter to write. Its speed is sufficient for 40 rooms. |
| Planarization | Removes links until the map is planar. Then it adds each link back on the route with the fewest crossings. | Near the minimum | It found the drawing of seed 21 with 1 crossing. |
| Tutte embedding | Pins the outer face on a convex polygon. Then it moves each other room to the mean position of its neighbors. | No crossings when the map is 3-connected | Rooms deep inside go near the middle. Rooms with 1 link, and chains of rooms with 2 links, need more steps. |
| Schnyder, de Fraysseix-Pach-Pollack | Put each room on a grid of whole numbers. They need a triangulation first. | No crossings, a grid of size n | The drawing fills one large triangle and has sharp angles. |

- In general, the minimum number of crossings is an NP-hard problem.
- The strong tools are in C++ (OGDF) or commercial (yFiles). The agent knows of no maintained JS library for planarization.
- The choice of the outer face is the main readability choice. The hand layouts of Jess also start from one outer loop.

### Ideas

| Idea | Note |
|---|---|
| The generator makes only planar maps | A rejoin targets only a room on the same face as the branch. Thus each map is planar, and the lab knows its flat drawing. |
| A planar map is a map that a player can draw on paper | Rooms have no location in the game (the Tardis rule), thus a player cannot see planarity in play. Only the map of Sabrina is not planar. |
| Try each side combination | Exact for the arc model. 8 to 12 branches give 256 to 4,096 tries. It cannot split or wrap a branch. |
| DMP and Tutte in JS | No crossings for each planar map. A large piece of code. |
| A Python layout step (networkx) | A step in `tools/` writes the positions for the page. The step runs outside the browser. |

### Readability and the minimap (Jess)

- A straight optimal path is not a requirement. The page draws it straight, but other layouts are also correct.
- At most 1 crossing is a goal for readability and planning. It is not a hard requirement.
- Jess can add a minimap later. Thus the layout code can move into the game later.
- A crossing is only a mark on the minimap and in the lab. A crossing adds no room and changes nothing in the world.
- If a bridge room comes back later, a bridge room on the optimal path does not count toward N. It is a passage.
- The current generator stays. A switch for each map, "Must have 0 crossings", is off by default. Jess wants the switch for maps where a bridge does not make sense.

Earlier notes that the minimap affects:

| Earlier note | Effect |
|---|---|
| Talk 1 Idea: no minimap shows the location of the gym | A minimap like a subway map shows rooms and links, not locations. Thus a minimap is possible. |
| Talk 1 Jess: no arrow points to the gym | A minimap that shows unvisited rooms or the Gym breaks this rule. |

Ideas:

| Idea | Note |
|---|---|
| The minimap shows only visited rooms | The maze race stays. A full minimap changes the race into route planning. |
| The layout runs one time on the full graph at map load | Rooms stay in place when the minimap shows them. |

Options for the switch (Idea):

| Option | How | Trade-off |
|---|---|---|
| A: Reroll | Test planarity, and use the next seed on a fail | The shapes stay as they are now. Big maps reroll often (table below). It needs a planarity test in JS (DMP). |
| B: Filter rejoins | Before each rejoin, remove each target that breaks planarity | One pass. Fewer long loops. With the switch on, a seed gives a different map. It needs DMP for each target. |
| C: Track faces | Keep one flat drawing, and permit a rejoin only to a room on the face of the branch | One pass, and the fastest. The drawer gets the flat drawing. It is the strictest option. |

With the switch on, the lab also needs a flat drawer, because the arc layout drew the planar seed 1301368788 with 7 crossings.

Maps that a drawing can show with 1 crossing or fewer (1,500 seeds for each row):

| Settings | Planar | 1 crossing found | Neither |
|---|---|---|---|
| N 8, 6 branches, length cap 4 | 89% | 11% | 0% |
| N 8, 8 branches, length cap 8 | 62% | 35% | 3% |
| N 14, 12 branches, length cap 8 | 12% | 33% | 55% |

The test for 1 crossing tries one flat drawing for each removed link. Thus it can miss a map that has a drawing with 1 crossing.

### The chain generator does not scale (facts)

400 seeds for each row, rejoin chance 0.6, length cap 4:

| N | Branches | Rooms | Links per room | Planar | Shortest route |
|---|---|---|---|---|---|
| 8 | 6 | 18 | 2.55 | 88% | 7.0 nodes |
| 14 | 10 | 30 | 2.58 | 34% | 8.4 nodes |
| 21 | 16 | 47 | 2.62 | 0.5% | 9.0 nodes |
| 30 | 22 | 66 | 2.62 | 0% | 9.7 nodes |
| 30 | 30 | 79 | 2.72 | 0% | 9.2 nodes |

A length cap of 8 gives almost the same results. At N 30, 30 branches and length cap 8 (300 seeds), all 80 branch links are shortcut links, and the shortest route is 9.1 nodes. Thus the green chain is not the optimal path, and G3 and G8 fail.

- The cause: a rejoin selects its target from all rooms with equal chance. On a long chain, most targets are far down the path.
- A far target makes a shortcut. Each branch that grows from that branch also gets the shortcut.
- The same far rejoins make the map not planar.
- Speed is not a problem. The generator, the planarity test and the arc layout stay fast at 80 rooms.

Jess: the project backs out of this form of generation and looks for a better method. Only the inside of `generate` in `tools/map-graph.js` changes. The page, the seed, the controls, the stats line and the arc layout stay.

Methods that keep the rules true at each step (Idea):

| Method | How | Trade-off |
|---|---|---|
| A: Cyclic generation (Unexplored) | Start with one loop from Start to Gym. One side is the optimal path, and the other side is the route with no key. Then replace links and rooms with small patterns. | A set of rules to write and tune. In talk 1, Jess did not feel strongly about it. |
| B: Graph grammar | Rewrite rules, for example "link to link plus bypass". Each rule is a table entry. | The most flexible method. It also has the most to design. |
| C: Abstract grid | Rooms sit on a hidden grid for generation only. Links join only grid neighbors. | Always planar, and the minimap layout is free. The shapes look like a grid. |
| D: Patch the chain generator | A bypass from path room i to path room j has a length of j minus i plus 1 or more. Rejoins stay in a window. | The smallest change. Planarity is not sure. |

### Graph grammars

Jess watched a video on Paul Merrell and a video on the Kiberon graph-grammar engine. Two lines of work use the name "graph grammar":

| Work | Input | Output | Global rules (N, locks, shortest route) |
|---|---|---|---|
| Hand rules (Dormans, the game Unexplored) | Rewrite rules: a pattern to find, and a result to put in its place | Each graph that the rules permit | True when each rule keeps them true |
| Merrell 2023, example-based (from his 2007 model synthesis paper, the source of WFC) | One example graph | New graphs, and each small area of a new graph matches a small area of the example | Not sure. Local match says nothing about the full map. |

Source: Merrell, "Technical Companion to Example-Based Procedural Modeling Using Graph Grammars" (https://arxiv.org/abs/2309.00275).

Idea: the hand layouts of Jess can be the examples for the method of Merrell. The agent did not read the paper closely, thus the fit to room graphs is not known.

The G rules as rewrite rules (Idea):

| Rule | Rewrite | What it keeps |
|---|---|---|
| G6 bypass | Link a to b gets a second route a, x, y, b | No route gets shorter. N and planarity stay. |
| G10 wrong turn | Room a gets a chain a, x, y | The same |
| G11 loop back | The end of a wrong turn links to a room near its start | Planar only when the target is on the same face. The project must define "near". |
| G8 shortcut | Two path rooms get a direct link with a lock | Only this rule can make a route shorter than N |

A rule matches a local pattern. Thus a rule cannot check "N is the shortest route". That rule stays true when no rule except the shortcut rule can make a route shorter.

### The Kiberon graph-grammar engine (facts)

Source: https://github.com/Kiberon-Labs/graph-grammar (npm package `graph-grammar` 1.1.0).

| Item | Fact |
|---|---|
| Engine | A graph rewriting engine in TypeScript. A rule has a pattern to find and a result. VF2++ finds the matches. It has NACs (patterns that stop a rule), property expressions, and strategies (`random`, `priority`, `sequential`, `maximal`). |
| Other parts | A visual React editor (live at https://gg.kiberonlabs.com), a Rust port, and a package for quest generation |
| Dependency | `zod` only |
| Format | ES modules only. The build keeps `zod` external. The game loads classic `<script>` files, and the lab opens from `file://`. Thus the engine needs a bundle into one classic script. |
| Seed | A `seed` in the grammar config controls each random choice. The same grammar and seed give the same result. |
| Maturity | Published by GitHub Actions with provenance, with a test suite. 5 stars, 0 forks, last push July 2026. |
| Dungeon example | Phases by priority: the spine (7 rooms or fewer), side rooms (chance 0.6, 8 or fewer), a boss room, treasure in dead ends, 3 locks and keys or fewer, monsters. A side room is always a leaf, thus the dungeon has no loops. |
| Limit | A rule cannot call our code. Thus a check such as "N is the shortest route" runs after the engine, or between calls to `engine.step()`. |
| Limit | In `engine.ts`, a NAC stops a rule when its pattern is anywhere in the graph. The agent read only `engine.ts`, thus the matcher can also have a local form. |

License:

- `package.json` and the two READMEs say MIT. The root README says "MIT © Kiberon Labs".
- The repo root and the JS package have no LICENSE file. Thus GitHub shows no license.
- `packages/graph-grammar-native/LICENSE` (the Rust port) has the standard MIT text with the line "Copyright (c) 2026 Kiberon Labs".
- MIT requires the notice in each copy. A vendored bundle MUST have these notices, in the pattern of `tools/vendor/cytoscape.LICENSE`:

| File | Source |
|---|---|
| `tools/vendor/graph-grammar.LICENSE` | A copy of `packages/graph-grammar-native/LICENSE` |
| `tools/vendor/zod.LICENSE` | The `zod` package, only when the bundle holds `zod` |

- Our own engine from the same ideas needs no notice, if it copies no code.

Options for the engine (Idea):

| Option | What it needs | Trade-off |
|---|---|---|
| A: Vendor a bundle | npm and a bundler in `tools/`, one classic script in `tools/vendor/`, and the two notices | The visual editor helps to design rules. It adds a build step and a young dependency. |
| B: Write our own engine | Our rules match 1 to 3 rooms. A few hundred lines in the style of `tools/map-graph.js`. | No dependency, and it can move into the game. No visual editor. |
| C: Design in the Kiberon editor, build our own engine | Rules go from the editor into option B | The editor helps, and nothing new goes into the repo. The project writes each rule two times. |
| D: Ask Kiberon for a LICENSE file in the JS package | An issue on their repo | It settles the notice for option A. It does not change the format. |

## Open

- [Open] What does the heightmap do? Talk 2 put the heightmap generator on hold.
- [Open] Which method makes the room plan, and does the project need WFC? In talk 2, Jess leans to a CSP node graph. Jess also suggested WFC inside each room.
- [Open] What was "Fact 2" about map generation? Jess forgot it. It was not about the last room.
- [Open] Does the time penalty reset after each gym, or does it last for the full run?
- [Open] What makes the maze walls: trees, cliffs, or the two together?
- [Open] Does the new direction change the order "PixiJS (#256) before tilesets (#8)"? Talk 2 adds three.js as an option.
- [Open] How does the room count of a map come from the loop and the gym? (See "Room count (open)".)
- [Open] What does high ground give: cover, range, damage or sight? Does the advantage apply to the player only, to enemies too, or also in gym duels?
- [Open] Do flyers, ghosts and bosses obey the stair rule, or do they ignore the terrain as they do now?
- [Open] Which renderer, and which light features?
- [Open] How many difficulty tiers do keys have?
- [Open] How does the generator round N (G4)?
- [Open] How far from the optimal path is "near" for a wrong turn (G11)?
- [Open] How does the switch "Must have 0 crossings" make a map planar: reroll, filter rejoins, or track faces? Which drawer draws a map when the switch is off?
- [Open] Which layout method does the lab use next?
- [Open] Must the optimal path be the only shortest route, with each bypass at least one room longer?
- [Open] How rare is a shortcut (G8): 0 or 1 for each map, exactly 1, or a tuning value for each gym?
- [Open] Can one map have shortcuts with keys of the two difficulty tiers (G9)?
- [Approved] A graph grammar replaces the chain generator (decision 2026-12-11-130-room-graph-grammar).
- [Approved] The engine is our own engine. The Kiberon editor MAY help to sketch rules (decision 2026-12-11-130-room-graph-grammar).
- [Open] What does a minimap show: visited rooms only, the full map, or also the Gym?
- [Open] When does a minimap layout run: one time on the full graph at map load, or after each new room?
- Talk 4 continues in `130 - Talk 4 Kiberon Walkthrough.md`, with its own Open list.
