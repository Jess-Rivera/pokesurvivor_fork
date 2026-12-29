// Builds the map of a room, and reads the height of its ground.
import type { HighGround, RoomGrid, RoomPlan, TileArea, Wall, WallLevels } from '../../data/rooms/room-types.ts';

const BASE_GROUND_LEVEL = 0;
const ALL_LEVELS: WallLevels = { from: -Infinity, to: Infinity };

export function buildRoom(plan: RoomPlan): RoomGrid {
  const grid = makeRoomGrid(plan.width, plan.height);
  for (const wall of plan.walls) addWall(grid, wall);
  for (const highGround of plan.highGround) addHighGround(grid, highGround);
  for (const stairs of plan.stairs) addStairs(grid, stairs);
  return grid;
}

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

/** Makes a rectangle of stairs. Put it on the low ground, against the front of a cliff. */
export function addStairs(grid: RoomGrid, area: TileArea): void {
  fillArea(grid.stairs, area, true);
}

/** The height of the ground in a tile. Stairs are a slope: low at the front of the tile, high at the back. */
export function groundHeight(grid: RoomGrid, row: number, column: number, y: number): number {
  const low = grid.ground[row][column];
  if (!grid.stairs[row][column]) return low;
  const high = grid.ground[row - 1][column];
  return low + (high - low) * (row + 1 - y);
}

// The area must be inside the room.
function fillArea<Value>(layer: Value[][], area: TileArea, value: Value): void {
  for (let row = area.top; row < area.top + area.height; row++) {
    layer[row].fill(value, area.left, area.left + area.width);
  }
}
