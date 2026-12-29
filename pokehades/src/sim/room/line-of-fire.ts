// The path of a straight shot: a straight line through the height of the room, which a cliff or a wall can stop.
import type { RoomGrid } from './room-grid.ts';

// A place in a room. All three are in tiles: x from the left, y from the top of the map, z up from the base ground.
export type Position = { x: number; y: number; z: number };

// How high above the feet a shot starts and lands. A placeholder: Jess did not pick the number yet.
export const SHOT_HEIGHT = 0.5;

/** The place where the ground or a wall stops the shot, or null if the shot gets to its end. */
export function findShotBlock(grid: RoomGrid, start: Position, end: Position): Position | null {
  // Cut the line at each tile border. Then each piece is inside one tile, and the tile alone decides about it.
  const cuts = [0, ...borderCrossings(start.x, end.x), ...borderCrossings(start.y, end.y), 1].sort((a, b) => a - b);

  for (let index = 0; index < cuts.length - 1; index++) {
    const pieceStart = positionAlong(start, end, cuts[index]);
    const pieceEnd = positionAlong(start, end, cuts[index + 1]);
    const blockedAt = findBlockInTile(grid, pieceStart, pieceEnd);
    if (blockedAt !== null) return positionAlong(pieceStart, pieceEnd, blockedAt);
  }
  return null;
}

// Where the line crosses a whole number, as a share of its length from 0 to 1.
function borderCrossings(from: number, to: number): number[] {
  const crossings: number[] = [];
  const last = Math.max(from, to);
  for (let border = Math.floor(Math.min(from, to)) + 1; border < last; border++) {
    crossings.push((border - from) / (to - from));
  }
  return crossings;
}

function positionAlong(start: Position, end: Position, share: number): Position {
  return {
    x: start.x + (end.x - start.x) * share,
    y: start.y + (end.y - start.y) * share,
    z: start.z + (end.z - start.z) * share,
  };
}

// The share of the piece where it is blocked, or null.
function findBlockInTile(grid: RoomGrid, start: Position, end: Position): number | null {
  // The middle of the piece is safely inside the tile. Its ends are on the border.
  const row = Math.floor((start.y + end.y) / 2);
  const column = Math.floor((start.x + end.x) / 2);

  const wall = grid.walls[row][column];
  if (wall) {
    const wallTop = wall.to + 1; // a wall on levels 0 and 1 ends where level 2 starts
    const blockedAt = findEntry(start.z - wallTop, end.z - wallTop, wall.from - start.z, wall.from - end.z);
    if (blockedAt !== null) return blockedAt;
  }

  // The ground is solid from its top down, so nothing is below it.
  const aboveGroundAtStart = start.z - groundHeight(grid, row, column, start.y);
  const aboveGroundAtEnd = end.z - groundHeight(grid, row, column, end.y);
  return findEntry(aboveGroundAtStart, aboveGroundAtEnd, -Infinity, -Infinity);
}

// Stairs are a slope: low at the front of the tile, high at the back.
function groundHeight(grid: RoomGrid, row: number, column: number, y: number): number {
  const low = grid.ground[row][column];
  if (!grid.stairs[row][column]) return low;
  const high = grid.ground[row - 1][column];
  return low + (high - low) * (row + 1 - y);
}

// Where a piece goes into something solid, as a share of the piece. It gets the distance above the solid part and the
// distance below it, at the start and at the end of the piece. More than 0 is outside. A touch counts as a hit.
function findEntry(aboveStart: number, aboveEnd: number, belowStart: number, belowEnd: number): number | null {
  if (aboveStart > 0 && aboveEnd > 0) return null;
  if (belowStart > 0 && belowEnd > 0) return null;
  if (aboveStart > 0) return aboveStart / (aboveStart - aboveEnd);
  if (belowStart > 0) return belowStart / (belowStart - belowEnd);
  return 0;
}
