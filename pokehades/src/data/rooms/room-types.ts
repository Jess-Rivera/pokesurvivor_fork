// What a room is, in tiles. A plan is what a person writes, and sim/room/room-grid.ts makes the grid from it.

// The z-levels that a wall fills. Both ends count, so { from: 0, to: 3 } is a wall on levels 0, 1, 2 and 3.
export type WallLevels = { from: number; to: number };

// Layers of the same size. Each is a list of rows, top row first. So a tile is ground[row][column], with the row
// before the column.
export type RoomGrid = {
  ground: number[][]; // the z-level of the ground
  stairs: boolean[][]; // true is a tile that climbs from its own ground to the ground of the tile above it on the map
  walls: (WallLevels | null)[][]; // null is a tile that has no wall
};

// A rectangle of tiles. The left column and the top row of a room are 0.
export type TileArea = { left: number; top: number; width: number; height: number };

export type Wall = TileArea & { levels: WallLevels };
export type HighGround = TileArea & { level: number };

// All that a room needs, as plain data.
export type RoomPlan = {
  width: number; // in tiles, with the ring of walls
  height: number;
  walls: Wall[];
  highGround: HighGround[]; // low to high, because a later one replaces the level of an earlier one
  stairs: TileArea[];
};
