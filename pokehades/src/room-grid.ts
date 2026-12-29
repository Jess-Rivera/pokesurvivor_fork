// The map of a room, in tiles: how high the ground is, and where the stairs and the walls are. It knows nothing about how they look.

// The z-levels that a wall fills. Both ends count, so { from: 0, to: 3 } is a wall on levels 0, 1, 2 and 3.
export type WallLevels = { from: number; to: number };

// Layers of the same size. Each is a list of rows, top row first. So a tile is ground[row][column], with the row
// before the column.
export type RoomGrid = {
  ground: number[][]; // the z-level of the ground
  stairs: boolean[][]; // true is a tile that climbs one level, from its own ground up to the tile above it on the map
  walls: (WallLevels | null)[][]; // null is a tile that has no wall
};

// A rectangle of tiles. The left column and the top row of a room are 0.
export type TileArea = { left: number; top: number; width: number; height: number };

export type Wall = TileArea & { levels: WallLevels };
export type HighGround = TileArea & { level: number };

const BASE_GROUND_LEVEL = 0;
const ALL_LEVELS: WallLevels = { from: -Infinity, to: Infinity };

/** Makes a flat room with a ring of walls, one tile thick. The width and the height are in tiles, with the ring. */
export function makeRoomGrid(width: number, height: number): RoomGrid {
  const grid: RoomGrid = { ground: [], stairs: [], walls: [] };
  for (let row = 0; row < height; row++) {
    // Each row needs its own array. If the rows shared one, a wall in one row would show in all of them.
    grid.ground.push(new Array<number>(width).fill(BASE_GROUND_LEVEL));
    grid.stairs.push(new Array<boolean>(width).fill(false));
    grid.walls.push(new Array<WallLevels | null>(width).fill(null));
  }

  addWall(grid, { left: 0, top: 0, width, height: 1, levels: ALL_LEVELS });
  addWall(grid, { left: 0, top: height - 1, width, height: 1, levels: ALL_LEVELS });
  addWall(grid, { left: 0, top: 0, width: 1, height, levels: ALL_LEVELS });
  addWall(grid, { left: width - 1, top: 0, width: 1, height, levels: ALL_LEVELS });
  return grid;
}

/** Puts a wall in the room. The ground below it stays. */
export function addWall(grid: RoomGrid, wall: Wall): void {
  fillArea(grid.walls, wall, wall.levels);
}

/** Raises the ground of a rectangle to a level. A cliff is not stored: it is where two neighbors have different levels. */
export function addHighGround(grid: RoomGrid, highGround: HighGround): void {
  fillArea(grid.ground, highGround, highGround.level);
}

/** Makes a rectangle of stairs. Put it on the low ground, against the front of a cliff that is one level higher. */
export function addStairs(grid: RoomGrid, area: TileArea): void {
  fillArea(grid.stairs, area, true);
}

// The area must be inside the room.
function fillArea<Value>(layer: Value[][], area: TileArea, value: Value): void {
  for (let row = area.top; row < area.top + area.height; row++) {
    layer[row].fill(value, area.left, area.left + area.width);
  }
}
