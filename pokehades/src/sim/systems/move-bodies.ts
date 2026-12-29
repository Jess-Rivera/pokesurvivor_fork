// Moves each body: it walks on the ground and on stairs, it jumps, and it falls from the edge of a cliff.
import { query } from 'bitecs';
import type { EntityId } from 'bitecs';
import {
  InAir,
  Inertia,
  IsJumping,
  JumpHeight,
  Position,
  Velocity,
  VerticalSpeed,
  WalkSpeed,
} from '../components/body.ts';
import { heightAt, isOnStairs, middleTile, moveFeet, moveOffStairsSide, tilesUnderFeet } from '../room/feet.ts';
import type { Position as Place } from '../room/line-of-fire.ts';
import type { RoomGrid } from '../room/room-grid.ts';
import type { GameWorld } from '../world.ts';

const STAIRS_PACE = 0.8; // the part of the walk speed that is left on stairs
const INERTIA_SECONDS = 0.2; // a run of this length builds about two thirds of the full inertia
const GRAVITY = 64; // in levels for each second, each second. A fall of two levels takes a quarter of a second.

// A body must move less than one tile in a step, or it could jump over a thin wall.
export function moveBodies(world: GameWorld, seconds: number): void {
  for (const body of query(world, [Position, Velocity, Inertia, WalkSpeed, InAir, VerticalSpeed])) {
    if (InAir[body]) moveInAir(world.grid, body, seconds);
    else walk(world.grid, body, seconds);
  }
}

/** The unit leaves the ground with the speed that it walks at now. The speed up is just enough to get to its jump height. */
export function startJump(grid: RoomGrid, body: EntityId): void {
  const pace = paceAt(grid, placeOf(body));
  Inertia.x[body] = Velocity.x[body] * pace.x;
  Inertia.y[body] = Velocity.y[body] * pace.y;
  VerticalSpeed[body] = Math.sqrt(2 * GRAVITY * JumpHeight[body]);
  InAir[body] = true;
  IsJumping[body] = true;
}

function walk(grid: RoomGrid, body: EntityId, seconds: number): void {
  const start = placeOf(body);
  const pace = paceAt(grid, start);
  const moved = moveFeet(grid, start, Velocity.x[body] * pace.x * seconds, Velocity.y[body] * pace.y * seconds);
  const end = moveOffStairsSide(grid, moved, WalkSpeed[body] * seconds);

  // From the real movement, so a unit that pushes against a wall builds none.
  const part = 1 - Math.exp(-seconds / INERTIA_SECONDS);
  Inertia.x[body] += ((end.x - start.x) / seconds - Inertia.x[body]) * part;
  Inertia.y[body] += ((end.y - start.y) / seconds - Inertia.y[body]) * part;

  const ground = heightAt(grid, middleTile(end), end);
  if (isOnStairs(grid, start) || isOnStairs(grid, end)) {
    end.z = ground;
  } else if (ground < end.z) {
    InAir[body] = true; // the middle is past the edge
    VerticalSpeed[body] = 0;
  }
  setPlace(body, end);
}

// On stairs, the walk speed covers the way up too: two levels up in one tile is three tiles of stairs.
function paceAt(grid: RoomGrid, place: Place): { x: number; y: number } {
  if (!isOnStairs(grid, place)) return { x: 1, y: 1 };
  const { row, column } = middleTile(place);
  const levels = grid.ground[row - 1][column] - grid.ground[row][column];
  return { x: STAIRS_PACE, y: STAIRS_PACE / (1 + levels) };
}

// A jump and a fall are the same movement: inertia carries the body, and gravity changes its vertical speed. While the
// feet are on an edge that the middle is not on, the body slides at one height.
function moveInAir(grid: RoomGrid, body: EntityId, seconds: number): void {
  const start = placeOf(body);
  const isRising = VerticalSpeed[body] > 0; // the ground that a jump leaves is not an edge
  const edge = isRising ? [] : tilesUnderFeet(start).filter((tile) => heightAt(grid, tile, start) >= start.z);
  const away = directionAway(middleTile(start), edge);
  const speedX = speedAtEdge(body, away.x, Inertia.x[body]);
  const speedY = speedAtEdge(body, away.y, Inertia.y[body]);
  const end = moveFeet(grid, start, speedX * seconds, speedY * seconds);

  if (edge.length === 0) {
    const speedBefore = VerticalSpeed[body];
    VerticalSpeed[body] -= GRAVITY * seconds;
    end.z += ((speedBefore + VerticalSpeed[body]) / 2) * seconds;
    // The feet can land on an edge that the middle is not on.
    const highest = Math.max(...tilesUnderFeet(end).map((tile) => heightAt(grid, tile, end)));
    if (end.z <= highest) {
      end.z = highest;
      VerticalSpeed[body] = 0;
    }
  }

  const ground = heightAt(grid, middleTile(end), end);
  if (ground >= end.z) {
    end.z = ground;
    InAir[body] = false;
    IsJumping[body] = false;
  }
  setPlace(body, end);
}

// On one axis. The feet slide off an edge, but a jump toward the edge goes on until the body is on top.
function speedAtEdge(body: EntityId, away: number, carried: number): number {
  const isTowardEdge = carried * away < 0;
  if (away === 0 || (IsJumping[body] && isTowardEdge)) return carried;
  return away * WalkSpeed[body];
}

// From the edge to the middle of the feet. An edge beside the middle counts before one at a corner.
function directionAway(middle: { row: number; column: number }, edge: { row: number; column: number }[]) {
  const beside = edge.find((tile) => tile.row === middle.row);
  const inFront = edge.find((tile) => tile.column === middle.column);
  const corner = beside || inFront ? undefined : edge[0];
  const tileX = beside ?? corner;
  const tileY = inFront ?? corner;
  return {
    x: tileX ? Math.sign(middle.column - tileX.column) : 0,
    y: tileY ? Math.sign(middle.row - tileY.row) : 0,
  };
}

function placeOf(body: EntityId): Place {
  return { x: Position.x[body], y: Position.y[body], z: Position.z[body] };
}

function setPlace(body: EntityId, place: Place): void {
  Position.x[body] = place.x;
  Position.y[body] = place.y;
  Position.z[body] = place.z;
}
