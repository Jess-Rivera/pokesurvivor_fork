// The world of the sim: the room and all entities in it. This file is the only one that adds an entity.
import { addComponents, addEntity, createWorld } from 'bitecs';
import type { EntityId } from 'bitecs';
import { Position, Velocity, WalkSpeed } from './components/body.ts';
import type { Position as Place } from './room/line-of-fire.ts';
import type { RoomGrid } from './room/room-grid.ts';

export type GameWorld = { grid: RoomGrid };

export function makeWorld(grid: RoomGrid): GameWorld {
  return createWorld<GameWorld>({ grid });
}

// It sets each value, because an array keeps the values of an entity that had the same number before.
export function spawnUnit(world: GameWorld, place: Place, walkSpeed: number): EntityId {
  const unit = addEntity(world);
  addComponents(world, unit, Position, Velocity, WalkSpeed);
  Position.x[unit] = place.x;
  Position.y[unit] = place.y;
  Position.z[unit] = place.z;
  Velocity.x[unit] = 0;
  Velocity.y[unit] = 0;
  WalkSpeed[unit] = walkSpeed;
  return unit;
}
