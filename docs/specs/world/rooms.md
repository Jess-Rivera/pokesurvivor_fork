# Rooms: tiles, heights and the view of a room

- **Role:** The spec for the inside of a room in the new game (`pokehades/`): its size, its layers, its heights and its zoom.
- **Owns:** The size of a cell in tiles, the layers, the walls, the terrain and the ground levels. It also owns the z of each thing, the line test for shots, and the zoom.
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
- To go up, a unit MUST use a ramp or stairs.
- A unit MAY drop from each cliff edge.
- High ground MUST NOT give a damage bonus.

## The line test for shots

- A straight shot is a straight line through the height of the room, from the attacker to the target.
- If the line touches the corner of a cliff, the cliff stops the shot. The rule is the same for a shot up and a shot down.
- A lobbed move MUST go above cliffs in the two directions.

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

## Open questions

- `[Open]` The height from which a shot starts. The test value is half a tile above the feet.
- `[Open]` The width of a shot. The line test has no width now.
- `[Open]` The minimum space below a bridge.
- `[Open]` The name "Fight Phase". Jess thinks about "Action Phase", but an Action is also a type of Map Card.
