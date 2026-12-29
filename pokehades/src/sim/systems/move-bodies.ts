// Moves each body: it walks on the ground and on stairs, it jumps, and it falls from the edge of a cliff.
import { query } from 'bitecs';
import type { EntityId } from 'bitecs';
import {
  DashBoost,
  InAir,
  Inertia,
  IsJumping,
  JumpHeight,
  Position,
  Velocity,
  VerticalSpeed,
  WalkSpeed,
} from '../components/body.ts';
import { heightAt, isOnStairs, middleTile, moveFeet, moveOffStairsSide, tilesUnderFeet, topAt } from '../room/feet.ts';
import type { Position as Place } from '../room/line-of-fire.ts';
import type { RoomGrid } from '../room/room-grid.ts';
import type { GameWorld } from '../world.ts';
import { wayOffWall } from '../room/wall-top.ts';
import { dashMultiplier, fadeDash, verticalDashMultiplier } from './dash.ts';

const STAIRS_PACE = 0.8; // the part of the walk speed that is left on stairs
const INERTIA_SECONDS = 0.2; // a run of this length builds about two thirds of the full inertia
const GRAVITY = 64; // in levels for each second, each second. A fall of two levels takes a quarter of a second.

const LEDGE_HELP = 0.3; // in levels. A jump that gets over an edge goes past it this much early. With more, it looks like a push up.
const MAX_TILES_PER_MOVE = 0.9; // one tile or more could go through a thin wall

export function moveBodies(world: GameWorld, seconds: number): void {
  for (const body of query(world, [Position, Velocity, Inertia, WalkSpeed, InAir, VerticalSpeed, DashBoost])) {
    // A fast dash moves in a few short parts.
    const parts = Math.ceil((fastestSpeed(body) * seconds) / MAX_TILES_PER_MOVE);
    for (let part = 0; part < parts; part++) {
      if (InAir[body]) moveInAir(world.grid, body, seconds / parts);
      else walk(world.grid, body, seconds / parts);
    }
    fadeDash(body, seconds);
  }
}

function fastestSpeed(body: EntityId): number {
  return Math.max(WalkSpeed[body], Math.hypot(Inertia.x[body], Inertia.y[body])) * dashMultiplier(body);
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
  const dash = dashMultiplier(body);
  const changeX = Velocity.x[body] * pace.x * dash * seconds;
  const changeY = Velocity.y[body] * pace.y * dash * seconds;
  const moved = moveFeet(grid, start, changeX, changeY);
  const end = moveOffStairsSide(grid, moved, WalkSpeed[body] * seconds);

  // From the real movement, so a unit that pushes against a wall builds none. Without the dash, because the dash
  // multiplies the inertia again in the air.
  const part = 1 - Math.exp(-seconds / INERTIA_SECONDS);
  Inertia.x[body] += ((end.x - start.x) / seconds / dash - Inertia.x[body]) * part;
  Inertia.y[body] += ((end.y - start.y) / seconds / dash - Inertia.y[body]) * part;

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
// feet are on an edge that the middle is not on, or on a wall, the body slides at one height.
function moveInAir(grid: RoomGrid, body: EntityId, seconds: number): void {
  const start = placeOf(body);
  const isRising = VerticalSpeed[body] > 0; // the ground that a jump leaves is not an edge
  const edge = isRising ? [] : tilesUnderFeet(start).filter((tile) => topAt(grid, tile, start) >= start.z);
  const middle = middleTile(start);
  if (edge.length > 0 && grid.walls[middle.row][middle.column]) turnOffWall(grid, body, start);
  const away = directionAway(middle, edge);
  // Without this, old inertia can carry a unit back onto the edge that it slides off, again and again.
  if (!IsJumping[body] && Inertia.x[body] * away.x < 0) Inertia.x[body] = 0;
  if (!IsJumping[body] && Inertia.y[body] * away.y < 0) Inertia.y[body] = 0;
  const dash = dashMultiplier(body);
  const speedX = speedAtEdge(body, away.x, Inertia.x[body] * dash);
  const speedY = speedAtEdge(body, away.y, Inertia.y[body] * dash);
  const end = moveFeet(grid, start, speedX * seconds, speedY * seconds, clearHeight(body));

  if (edge.length === 0) {
    const speedBefore = VerticalSpeed[body];
    VerticalSpeed[body] -= GRAVITY * seconds;
    end.z += ((speedBefore + VerticalSpeed[body]) / 2) * verticalDashMultiplier(body) * seconds;
  }
  // The feet can land on an edge that the middle is not on. If the edge is the side of stairs, they also go up with it.
  const highest = Math.max(...tilesUnderFeet(end).map((tile) => topAt(grid, tile, end)));
  if (end.z <= highest && VerticalSpeed[body] <= 0) {
    end.z = highest;
    VerticalSpeed[body] = 0;
  }

  const landing = middleTile(end);
  const ground = heightAt(grid, landing, end);
  const canLand = VerticalSpeed[body] <= 0 || isOnStairs(grid, end); // a jump up the stairs can meet them on the way up
  if (canLand && ground >= end.z && !grid.walls[landing.row][landing.column]) {
    end.z = ground;
    InAir[body] = false;
    IsJumping[body] = false;
  }
  setPlace(body, end);
}

// How high an edge can be when the body goes over it.
function clearHeight(body: EntityId): number {
  const { z } = placeOf(body);
  if (VerticalSpeed[body] <= 0) return z;
  const topOfJump = z + VerticalSpeed[body] ** 2 / (2 * GRAVITY);
  return Math.min(z + LEDGE_HELP, topOfJump);
}

// Nothing can stand on a wall. It carries the body to a side, and the body keeps that direction when it falls.
function turnOffWall(grid: RoomGrid, body: EntityId, place: Place): void {
  const way = wayOffWall(grid, place, { x: Inertia.x[body], y: Inertia.y[body] });
  if (way.x !== 0) Inertia.x[body] = way.x * Math.max(WalkSpeed[body], Inertia.x[body] * way.x);
  if (way.y !== 0) Inertia.y[body] = way.y * Math.max(WalkSpeed[body], Inertia.y[body] * way.y);
}

// On one axis. The feet slide off an edge, but a jump toward the edge goes on until the body is on top.
function speedAtEdge(body: EntityId, away: number, carried: number): number {
  const isJumpTowardEdge = carried * away < 0; // a fall has no inertia toward the edge
  if (away === 0 || isJumpTowardEdge) return carried;
  return away * Math.max(WalkSpeed[body], carried * away); // a dash is faster than the slide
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
