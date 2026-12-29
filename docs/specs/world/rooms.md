# Rooms: tiles, heights and the view of a room

- **Role:** The spec for the inside of a room in the new game (`pokehades/`): its size, its layers, its heights and its zoom.
- **Owns:** The size of a cell in tiles, the layers, the walls, the terrain and the ground levels. It also owns the z of each thing, the line test for shots, walking, falling, the camera and the zoom.
- **Does not own:** The board, the links and the height of a cell: docs/specs/world/map-cards.md. Aim: docs/specs/moves/attack-controls.md. The sim and the render: docs/specs/engine/ecs-architecture.md.
- **Source:** The talk between Jess and the AI agent on 2026-12-28 (#269).

Each rule is `[Approved]`, unless its line or its section has a different tag. Each number is a value for tuning.

## The board, the cell, the room and the tile

| Term | What it is | Where the player sees it |
|---|---|---|
| Board | The grid of cells of a map | Card Phase |
| Cell | One square of the board. A card puts a room in it. | Card Phase |
| Room | The place where the player fights | Fight Phase |
| Tile | One square of 16 x 16 art pixels in a room | Fight Phase |

- A cell MUST be a square of 80 x 80 tiles. Each cell has the same size.
- A room MAY have each shape that fits in its cell. A room is 64 x 64 tiles at most. Thus 8 tiles stay free on each side.
- The player MUST walk through the corridors. A corridor crosses the border or the corner between two cells.
- `[Proposed]` The board is a separate picture. The change from the Card Phase to the Fight Phase blends from the cell into its room.

## Two different heights

| Height | Where | What it changes |
|---|---|---|
| Cell height, -2 to +2 | On the board | The cards, the corridors and the timer (map-cards.md, section 5) |
| Ground level | In a room, for each tile | The fight |

## Layers

- A room is a stack of floor layers. In a layer, each tile has a terrain and a ground level.
- The ground layer covers the full room. Its base level is z = 0.
- One z-level is 16 art pixels, the height of one tile.
- An upper layer has only the tiles of a bridge or a different high floor. Thus a unit can walk above and below a bridge.
- A unit stands on the highest floor that is at its feet or below its feet.
- Walls are a separate layer. The ground stays below a wall.
- Each wall MUST give the z-levels that it fills, for example from 0 to 3. Both ends count.
- The wall ring at the edge of a room MUST fill all z-levels.
- Terrain is the floor, a liquid, and so on. A table gives the rules of each terrain.
- An object, for example a rock or a chest, is an entity. It is not a tile.
- There is no limit for the number of ground levels in a room.

## Movement between levels

- Each thing that moves has a z. If its z is above the floor, it is in the air.
- A transition piece is a ramp, stairs or a bank. A unit that walks can go up only on a transition piece.
- A jump can climb one level. It MUST NOT climb two levels.
- Thus a hill of one level that has no transition piece is an area that needs a jump.
- A tile of level 1 beside a cliff of level 2 is a step. Two jumps are then a second way up, as an alternative to the stairs.
- A unit MAY drop from each cliff edge.
- High ground MUST NOT give a damage bonus.

## Jump and dash

The dash is also the dodge. The numbers of the two moves are open until the feel test.

| Rule | Jump | Dash |
|---|---|---|
| Cost | Free | A charge |
| Direction | The unit cannot steer until it lands | The direction that the unit moves in |
| Who can do it | The player and wild Pokemon | The player. Wild Pokemon cannot. |

- The first test value of the jump height is 1.5 levels. The unit is then in the air for 0.43 seconds.
- A jump keeps the speed that the unit had when it left the ground. Thus a jump out of mud is short.
- More speed makes a jump longer. This is intended, also when a fast Pokemon crosses a gap that is made for a dash.
- One gravity applies to each unit in the air, also during a dash.
- A jump and an early dash can climb 2 levels from the ground of the unit. The tight timing is intended. The two orders work: the jump first, or the dash first.
- If a jump is high enough for an edge, the unit MAY touch the cliff for a few frames, as if it climbs the edge. The help to pass the edge starts 0.3 levels below it. With more help, the jump looks like it gets a push up.
- A unit in the air can cross a wall that is lower than its feet. No unit can stand on a wall: the wall carries it to a side. A thin wall carries it forward.
- A dash multiplies the velocity of the unit. The multiplier decays quickly to 1. The first test values are 4x at the start, and about two thirds of the boost gone after 0.15 seconds.
- `[Proposed]` The unit cannot steer for the first 0.25 seconds of a dash. The next dash can start 0.2 seconds after that, until the charges exist.
- In the air, the dash also multiplies the vertical speed. Early in a jump, the unit goes higher and further. At the top of a jump, the dash is flat. On the way down, the unit lands sooner.
- `[Proposed]` The vertical speed gets a quarter of the boost, or an early dash climbs four levels. With a quarter, a jump and an early dash get to about 2.2 levels.
- `[Proposed]` If the unit does not move, the dash uses its walk speed in the last direction.
- The way that a player must take through a room MUST NOT need a jump or a dash. They open only shortcuts and extra areas.
- A room MAY have an island: high ground that only a jump and a dash together can reach. Its gap MUST be wider than a jump alone and wider than a dash alone.
- Lobbed attacks, flying enemies and the timer are the answers to a player who stays on an island.
- `[Proposed]` A wild Pokemon waits for a short time before it jumps.

## Speed of the ground

- Each terrain has a speed modifier in the terrain table. Examples are tall grass, mud, sand and water. The first test values are 0.5x and 0.7x.
- A river is ground of level -1 or -2 that has a speed modifier. A player can cross it slowly, or jump and dash across it.
- A river bank is a transition piece. Where a river has no bank, the unit needs a jump to leave the river.
- The modifier slows a dash on the ground. It MUST NOT slow a unit in the air.
- `[Proposed]` Water types ignore the modifier of water. Flying types ignore the river.

## Weight tiers

Each copy of a Pokemon has its own weight, from 80% to 120% of the weight of its species. The species weights go from 0.1 kg to 999.9 kg, so the game uses five tiers and not the weight itself.

`[Proposed]` The limits, and the effects:

| Tier | Weight | Part of the 1025 species | Example |
|---|---|---|---|
| Ultra Light | Below 5 kg | 15% | Gastly, Pidgey |
| Light | 5 kg to below 20 kg | 27% | Charmander, Pikachu |
| Medium | 20 kg to below 80 kg | 35% | Geodude |
| Heavy | 80 kg to below 200 kg | 14% | Charizard, Machamp |
| Ultra Heavy | 200 kg and more | 9% | Snorlax, Onix |

- A lighter tier jumps higher and further. The height stays between 1.2 and 1.8 levels, so each tier can climb one level and no tier can climb two.
- A heavy landing hits or pushes the enemies near it.
- The first jump is the same for all units. The tiers come after the feel test of that jump.

## Walking

- A unit MUST get its full speed at once, and it MUST stop at once. A diagonal is not faster.
- The walk speed is 7.7 tiles for each second.
- The feet of a unit are 0.75 x 0.5 tiles. Thus a unit fits through a gap of one tile. The bulk of the median Pokemon sprite is 15 px wide.
- A unit that walks slides along a wall. A wall stops it at each height.
- On stairs, a unit walks at 80% of its speed. The levels that it climbs count as distance.
- The sides of stairs MUST stop a unit from the two directions.
- The camera trails behind the player. It closes about two thirds of the distance in 0.2 seconds, and it stops at the edge of the room.

## Falling

- A unit MUST fall when its middle is past an edge. First its feet slide off the edge, then it falls.
- A unit MUST NOT steer until it lands.
- A fall carries the inertia of the unit. Inertia follows the real movement slowly: a run of 0.2 seconds gives about two thirds of it.
- Thus a tap at an edge of two levels lands 0.5 tiles out, and a long run lands about 2 tiles out.
- A fall of two levels takes 0.25 seconds.

## What covers what

`[Proposed]` The full section. It is built, and it waits for the feel test of Jess.

- The room is one list that is sorted by depth, from the back to the front. The depth is the position down the map, not the height.
- Each row of tiles is one item. A unit is one item, at the exact position of its feet.
- An object has one strip for each row of its base. If not, the ground of its second row covers it.
- A unit that is covered shows as a ghost, which is a faint copy.
- If two things share the same position, the height decides. Bridges need this rule, and they come later.

## The line test for shots

- A straight shot is a straight line through the height of the room, from the attacker to the target.
- If the line touches the corner of a cliff, the cliff stops the shot. The rule is the same for a shot up and a shot down.
- A lobbed move MUST go above cliffs in the two directions.
- The player and wild Pokemon can fire a straight shot in the air. The shot starts from the height of the unit at that moment. Thus a shot at the top of a jump can reach a target on high ground.

The left side shows the room from above. The right side shows it from the side.

```
     #
     #                           @
     #                     -------+
    @#   ?                        |   ?      The line is clear.
     #                            +-------
     #                      @
@    #   ?                 -------+
     #                            |    ?     The corner stops the shot.
     #                            +-------
```

`[Proposed]` The angle of a shot, for the aim work (#175):

- If an enemy is near the cursor, the shot goes to the body of the enemy.
- If no enemy is near the cursor, the shot goes to the floor below the cursor.
- If you are below a bridge, the bridge fades. Then the cursor selects the lower floor.

## The zoom

- The zoom is the number of monitor pixels for each art pixel. It MUST be a whole number.
- The zoom MUST come from the size of the monitor. The size of the window MUST NOT change it. A larger window shows more of the room.
- The number of tiles on the screen MAY be different on each monitor. The art style has priority.

| Monitor | Zoom |
|---|---|
| 1080p | 2x |
| 1440p | 3x |
| 4K | 5x |

## The tileset art

- The art MUST have true 16 px tiles, so its pixels match the pixels of a Pokemon.
- The first tileset is Gentle Forest, in `assets/tileset/_not-shipped/`. Git ignores the folder.
- The art MUST NOT go into the public repo. The license of Mana Seed does not permit a copy for other people. The game needs its own copy of the sheet, in a folder that git also ignores.
- The license also does not permit an AI tool to change the art. The code can place the tiles.
- The free pack has no Tiled files, so the code needs its own rules for the neighbors of a tile.
- The pack has no cliff piece for a wall that is 1 tile wide. A plateau needs 2 tiles or more.

## How the game makes a room

`[Proposed]` The full section. Nothing here exists yet.

1. A function in the game makes the room from a seed, the biome, the card and the links. There is no file to import.
2. A noise field gives a height to each tile. The function rounds it to z-levels, and low ground can become a liquid.
3. The function removes the areas that are too thin. Then it adds the stairs and the openings for the links.
4. It tests that the player can walk between all openings. If not, it tries the next seed.
5. The result is a `RoomPlan` or a `RoomGrid`, as for the two test rooms. The render selects the image of each tile from its neighbors.
6. Wave Function Collapse can come later, to arrange the terrain after step 2.

## Open questions

- `[Open]` The charges and the cooldown of the dash. More walk speed makes the dash longer, because the dash is a multiplier (#184).
- `[Open]` Whether a dash protects the unit as the old dodge did, with a smaller body.
- `[Open]` How the player sees the height in real art, because the grass is the same on each level. Ideas: a shadow below a cliff, and lighter high ground.
- `[Open]` Whether a ghost shows through other units, or only through terrain and objects. The agent recommends the second.
- `[Open]` The width of the feet of a large Pokemon.
- `[Open]` The height from which a shot starts. The test value is half a tile above the feet.
- `[Open]` The width of a shot. The line test has no width now.
- `[Open]` The minimum space below a bridge.
- `[Open]` The name "Fight Phase". Jess thinks about "Action Phase", but an Action is also a type of Map Card.
