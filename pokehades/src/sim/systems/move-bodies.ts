// Moves each body: it walks on the ground and on stairs, and it falls from the edge of a cliff.
import { query } from 'bitecs';
import type { EntityId } from 'bitecs';
import { FallSpeed, InAir, Inertia, Position, Velocity, WalkSpeed } from '../components/body.ts';
import { heightAt, isOnStairs, middleTile, moveFeet, moveOffStairsSide, tilesUnderFeet } from '../room/feet.ts';
import type { Position as Place } from '../room/line-of-fire.ts';
import type { RoomGrid } from '../room/room-grid.ts';
import type { GameWorld } from '../world.ts';

const STAIRS_PACE = 0.8; // the part of the walk speed that is left on stairs
const INERTIA_SECONDS = 0.2; // a run of this length builds about two thirds of the full inertia
const GRAVITY = 64; // in levels for each second, each second. A fall of two levels takes a quarter of a second.

// A body must move less than one tile in a step, or it could jump over a thin wall.
export function moveBodies(world: GameWorld, seconds: number): void {
  for (const body of query(world, [Position, Velocity, Inertia, WalkSpeed, InAir, FallSpeed])) {
    if (InAir[body]) fall(world.grid, body, seconds);
    else walk(world.grid, body, seconds);
  }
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
    FallSpeed[body] = 0;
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

// First the feet slide off the edge at one height. Then the body falls, and its inertia carries it.
function fall(grid: RoomGrid, body: EntityId, seconds: number): void {
  const start = placeOf(body);
  const edge = tilesUnderFeet(start).filter((tile) => heightAt(grid, tile, start) >= start.z);
  const away = directionAway(middleTile(start), edge);
  const speedX = away.x === 0 ? Inertia.x[body] : away.x * WalkSpeed[body];
  const speedY = away.y === 0 ? Inertia.y[body] : away.y * WalkSpeed[body];
  const end = moveFeet(grid, start, speedX * seconds, speedY * seconds);

  if (edge.length === 0) {
    FallSpeed[body] += GRAVITY * seconds;
    // The feet can land on an edge while the middle is past it. Then they slide off that edge too.
    const highest = Math.max(...tilesUnderFeet(end).map((tile) => heightAt(grid, tile, end)));
    end.z = Math.max(end.z - FallSpeed[body] * seconds, highest);
    if (end.z === highest) FallSpeed[body] = 0;
  }

  const ground = heightAt(grid, middleTile(end), end);
  if (ground >= end.z) {
    end.z = ground;
    InAir[body] = false;
  }
  setPlace(body, end);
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
