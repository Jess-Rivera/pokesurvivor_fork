// The grid of a room: which kind of tile is in each cell. It knows nothing about how a tile looks.

// Step 3 adds 'wall' here. TypeScript then rejects any other word, so a typo cannot get into a grid.
export type TileKind = 'floor';

// A list of rows, top row first. So a cell is grid[row][column], with the row before the column.
export type RoomGrid = TileKind[][];

/** Makes a room that is all floor. The width and the height are in tiles. */
export function makeRoomGrid(width: number, height: number): RoomGrid {
  const grid: RoomGrid = [];
  for (let row = 0; row < height; row++) {
    // Each row needs its own array. If the rows shared one, a wall in one row would show in all of them.
    grid.push(new Array<TileKind>(width).fill('floor'));
  }
  return grid;
}
