// Moves each body, and stops its feet at walls, cliffs and stairs.
//
// It moves along x, then along y. So a wall that stops one of the two leaves the other, and the body slides along it.
import { query } from 'bitecs';
import { Position, Velocity } from '../components/body.ts';
import type { RoomGrid } from '../room/room-grid.ts';
import type { GameWorld } from '../world.ts';

// The part of a body that touches the room, in tiles. The width is 12 art pixels, so it fits through a gap of one tile.
export const FEET = { width: 0.75, depth: 0.5 };

// A body must move less than one tile in a step, or it could jump over a thin wall.
export function moveBodies(world: GameWorld, seconds: number): void {
  const { grid } = world;
  for (const body of query(world, [Position, Velocity])) {
    const z = Position.z[body];

    const rows = tilesUnder(Position.y[body], FEET.depth);
    Position.x[body] = moveUntilBlocked(Position.x[body], Velocity.x[body] * seconds, FEET.width, (column) =>
      rows.some((row) => isBlocked(grid, row, column, z))
    );

    const columns = tilesUnder(Position.x[body], FEET.width);
    Position.y[body] = moveUntilBlocked(Position.y[body], Velocity.y[body] * seconds, FEET.depth, (row) =>
      columns.some((column) => isBlocked(grid, row, column, z))
    );
  }
}

// The rows or the columns that the feet are on. Feet that only touch the border of a tile are not on it.
function tilesUnder(middle: number, size: number): number[] {
  const tiles: number[] = [];
  for (let tile = Math.floor(middle - size / 2); tile < middle + size / 2; tile++) tiles.push(tile);
  return tiles;
}

/** The new middle of the feet on one axis. If the tile in front is blocked, the feet stop at its border. */
function moveUntilBlocked(from: number, change: number, size: number, isTileBlocked: (tile: number) => boolean) {
  if (change === 0) return from;
  const to = from + change;
  if (change > 0) {
    const tile = Math.ceil(to + size / 2) - 1;
    return isTileBlocked(tile) ? tile - size / 2 : to;
  }
  const tile = Math.floor(to - size / 2);
  return isTileBlocked(tile) ? tile + 1 + size / 2 : to;
}

// For now a body stays on its level: each change of level blocks it, and so do stairs.
function isBlocked(grid: RoomGrid, row: number, column: number, z: number): boolean {
  if (grid.stairs[row][column] || grid.ground[row][column] !== z) return true;
  const wall = grid.walls[row][column];
  return wall !== null && wall.from <= z && z <= wall.to;
}
