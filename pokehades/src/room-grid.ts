// The map of a room, in tiles: how high the ground is, and where the walls are. It knows nothing about how they look.

// The z-levels that a wall fills. Both ends count, so { from: 0, to: 3 } is a wall on levels 0, 1, 2 and 3.
export type WallLevels = { from: number; to: number };

// Two layers of the same size. Each is a list of rows, top row first. So a tile is ground[row][column], with the row
// before the column.
export type RoomGrid = {
  ground: number[][]; // the z-level of the ground
  walls: (WallLevels | null)[][]; // null is a tile that has no wall
};

// A wall that fills a rectangle of tiles. The left column and the top row of a room are 0.
export type Wall = { left: number; top: number; width: number; height: number; levels: WallLevels };

const BASE_GROUND_LEVEL = 0;
const ALL_LEVELS: WallLevels = { from: -Infinity, to: Infinity };

/** Makes a flat room with a ring of walls, one tile thick. The width and the height are in tiles, with the ring. */
export function makeRoomGrid(width: number, height: number): RoomGrid {
  const grid: RoomGrid = { ground: [], walls: [] };
  for (let row = 0; row < height; row++) {
    // Each row needs its own array. If the rows shared one, a wall in one row would show in all of them.
    grid.ground.push(new Array<number>(width).fill(BASE_GROUND_LEVEL));
    grid.walls.push(new Array<WallLevels | null>(width).fill(null));
  }

  addWall(grid, { left: 0, top: 0, width, height: 1, levels: ALL_LEVELS });
  addWall(grid, { left: 0, top: height - 1, width, height: 1, levels: ALL_LEVELS });
  addWall(grid, { left: 0, top: 0, width: 1, height, levels: ALL_LEVELS });
  addWall(grid, { left: width - 1, top: 0, width: 1, height, levels: ALL_LEVELS });
  return grid;
}

/** Puts a wall in the room. The ground below it stays. The wall must be inside the room. */
export function addWall(grid: RoomGrid, wall: Wall): void {
  for (let row = wall.top; row < wall.top + wall.height; row++) {
    for (let column = wall.left; column < wall.left + wall.width; column++) {
      grid.walls[row][column] = wall.levels;
    }
  }
}
