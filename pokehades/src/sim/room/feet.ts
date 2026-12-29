// Where the feet of a unit can go in a room. It moves them until a wall, a cliff or the side of stairs stops them.
import type { Position } from './line-of-fire.ts';
import { groundHeight } from './room-grid.ts';
import type { RoomGrid } from './room-grid.ts';

// The part of a body that touches the room, in tiles. The width is 12 art pixels, so it fits through a gap of one tile.
export const FEET = { width: 0.75, depth: 0.5 };

export type Tile = { row: number; column: number };

/** The tile below the middle of the feet. It decides what the unit stands on. */
export function middleTile(place: Position): Tile {
  return { row: Math.floor(place.y), column: Math.floor(place.x) };
}

/** All tiles that the feet are on. Feet that only touch the border of a tile are not on it. */
export function tilesUnderFeet(place: Position): Tile[] {
  const columns = tilesAcross(place.x, FEET.width);
  return tilesAcross(place.y, FEET.depth).flatMap((row) => columns.map((column) => ({ row, column })));
}

export function isOnStairs(grid: RoomGrid, place: Position): boolean {
  const { row, column } = middleTile(place);
  return grid.stairs[row][column];
}

/** The height of the ground in a tile, at the part of the tile that is nearest to the unit. */
export function heightAt(grid: RoomGrid, { row, column }: Tile, place: Position): number {
  return groundHeight(grid, row, column, Math.min(Math.max(place.y, row), row + 1));
}

/** The height that feet can land on: the top of the wall in a tile, or its ground. */
export function topAt(grid: RoomGrid, tile: Tile, place: Position): number {
  const wall = grid.walls[tile.row][tile.column];
  const ground = heightAt(grid, tile, place);
  return wall ? Math.max(wall.to + 1, ground) : ground; // a wall on levels 0 and 1 ends where level 2 starts
}

/**
 * It moves along x, then along y. So a wall that stops one of the two leaves the other, and the unit slides along it.
 * `clearHeight` is for a unit in the air: it can go over each top that is not higher. A unit on the ground has none, and
 * all walls stop it.
 */
export function moveFeet(
  grid: RoomGrid,
  place: Position,
  changeX: number,
  changeY: number,
  clearHeight?: number
): Position {
  const middle = middleTile(place);
  const isStopped = (from: Position, tile: Tile) =>
    clearHeight === undefined ? isBlocked(grid, from, tile) : topAt(grid, tile, from) > clearHeight;
  const rows = tilesAcross(place.y, FEET.depth);
  const x = moveUntilBlocked(
    place.x,
    changeX,
    FEET.width,
    (column) =>
      // The side of stairs stops the unit from the two directions. A unit in the air can go over it.
      (clearHeight === undefined && grid.stairs[middle.row][column] !== grid.stairs[middle.row][middle.column]) ||
      rows.some((row) => isStopped(place, { row, column }))
  );

  const moved = { ...place, x };
  const columns = tilesAcross(x, FEET.width);
  const y = moveUntilBlocked(
    place.y,
    changeY,
    FEET.depth,
    // The unit is already in its own row, so only a different row can stop it.
    (row) => row !== middle.row && columns.some((column) => isStopped(moved, { row, column }))
  );
  return { ...moved, y };
}

/** If the feet are half on the stairs and half beside them, moves them to the side that the middle is on. */
export function moveOffStairsSide(grid: RoomGrid, place: Position, distance: number): Position {
  const { row, column: middle } = middleTile(place);
  const wrongSide = tilesAcross(place.x, FEET.width).find(
    (column) => grid.stairs[row][column] !== grid.stairs[row][middle]
  );
  if (wrongSide === undefined) return place;
  const x =
    wrongSide > middle
      ? Math.max(place.x - distance, wrongSide - FEET.width / 2)
      : Math.min(place.x + distance, wrongSide + 1 + FEET.width / 2);
  return { ...place, x };
}

function tilesAcross(middle: number, size: number): number[] {
  const tiles: number[] = [];
  for (let tile = Math.floor(middle - size / 2); tile < middle + size / 2; tile++) tiles.push(tile);
  return tiles;
}

/** The new middle of the feet on one axis. If the tile in front is blocked, they stop at its border. They never go back. */
function moveUntilBlocked(from: number, change: number, size: number, isTileBlocked: (tile: number) => boolean) {
  if (change === 0) return from;
  const to = from + change;
  if (change > 0) {
    const tile = Math.ceil(to + size / 2) - 1;
    return isTileBlocked(tile) ? Math.max(from, tile - size / 2) : to;
  }
  const tile = Math.floor(to - size / 2);
  return isTileBlocked(tile) ? Math.min(from, tile + 1 + size / 2) : to;
}

// For a unit on the ground. Lower ground does not block, because a unit can fall from each edge.
function isBlocked(grid: RoomGrid, place: Position, tile: Tile): boolean {
  if (grid.walls[tile.row][tile.column]) return true;
  return heightAt(grid, tile, place) > place.z && !isTopOfStairs(grid, place, tile);
}

// The front of the feet gets to the top of the stairs while the middle is still lower.
function isTopOfStairs(grid: RoomGrid, place: Position, tile: Tile): boolean {
  const stairsRow = middleTile(place).row;
  return isOnStairs(grid, place) && tile.row === stairsRow - 1 && grid.stairs[stairsRow][tile.column];
}
