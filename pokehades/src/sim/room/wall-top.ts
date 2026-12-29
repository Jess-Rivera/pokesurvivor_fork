// The way off the top of a wall, for a unit that lands there.
import { WALL_FORWARD_BONUS } from '../../data/movement.ts';
import type { Position } from '../../data/position.ts';
import type { RoomGrid } from '../../data/rooms/room-types.ts';
import { middleTile, topAt } from './feet.ts';

const SIDES = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

/** The side that the unit slides to: the nearest one, but it prefers the direction that the unit moves in. */
export function wayOffWall(
  grid: RoomGrid,
  place: Position,
  moving: { x: number; y: number }
): { x: number; y: number } {
  const speed = Math.hypot(moving.x, moving.y) || 1;
  let best = { x: 0, y: 0 };
  let bestScore = Infinity;
  for (const side of SIDES) {
    const forward = (side.x * moving.x + side.y * moving.y) / speed;
    const score = distanceToSide(grid, place, side) - WALL_FORWARD_BONUS * forward;
    if (score < bestScore) {
      best = side;
      bestScore = score;
    }
  }
  return best;
}

// Infinity if something higher than the wall is in the way.
function distanceToSide(grid: RoomGrid, place: Position, side: { x: number; y: number }): number {
  const { row, column } = middleTile(place);
  const inTile = { x: place.x - column, y: place.y - row };
  let distance =
    side.x + side.y > 0 ? 1 - inTile.x * side.x - inTile.y * side.y : -inTile.x * side.x - inTile.y * side.y;
  for (let tiles = 1; ; tiles++) {
    const tile = { row: row + side.y * tiles, column: column + side.x * tiles };
    if (topAt(grid, tile, place) > place.z) return Infinity;
    if (!grid.walls[tile.row][tile.column]) return distance;
    distance++;
  }
}
