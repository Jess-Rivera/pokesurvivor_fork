// The rules of walking on flat ground: a wall stops you, you slide along it, and a diagonal is not faster.
import { expect, test } from 'vitest';
import { Position } from '../components/body.ts';
import { buildRoom } from '../room/room-grid.ts';
import type { RoomPlan } from '../room/room-grid.ts';
import { STEP_SECONDS, stepWorld } from '../step.ts';
import { makeWorld, spawnUnit } from '../world.ts';
import { FEET } from './move-bodies.ts';

const WALK_SPEED = 6;
const START = { x: 5.5, y: 5.5, z: 0 };

// Column 8 is a wall with a gap of one tile, in row 5. Row 8 has a plateau that has stairs in front of it.
const PLAN: RoomPlan = {
  width: 14,
  height: 14,
  walls: [
    { left: 8, top: 1, width: 1, height: 4, levels: { from: 0, to: 1 } },
    { left: 8, top: 6, width: 1, height: 2, levels: { from: 0, to: 1 } },
  ],
  highGround: [{ left: 1, top: 8, width: 12, height: 2, level: 2 }],
  stairs: [{ left: 5, top: 10, width: 2, height: 1 }],
};

/** Walks in one direction for a time, and gives the place where the unit is at the end. */
function walk(direction: { x: number; y: number }, seconds: number, start = START) {
  const world = makeWorld(buildRoom(PLAN));
  const unit = spawnUnit(world, start, WALK_SPEED);
  for (let step = 0; step < Math.round(seconds / STEP_SECONDS); step++) stepWorld(world, [{ unit, direction }]);
  return { x: Position.x[unit], y: Position.y[unit], z: Position.z[unit] };
}

test('a unit walks at its speed, and a diagonal is not faster', () => {
  expect(walk({ x: 1, y: 0 }, 0.2).x - START.x).toBeCloseTo(WALK_SPEED * 0.2);

  const end = walk({ x: -1, y: -1 }, 0.5);
  expect(Math.hypot(end.x - START.x, end.y - START.y)).toBeCloseTo(WALK_SPEED * 0.5);
});

test('a unit stops when nothing is held', () => {
  expect(walk({ x: 0, y: 0 }, 1)).toEqual(START);
});

test('a wall stops the feet at its edge, and the unit slides along it', () => {
  const start = { x: 6.5, y: 2.5, z: 0 };
  const end = walk({ x: 1, y: 0.5 }, 0.5, start);
  expect(end.x).toBe(8 - FEET.width / 2);
  expect(end.y).toBeGreaterThan(start.y);
});

test('the feet fit through a gap of one tile', () => {
  expect(walk({ x: 1, y: 0 }, 1).x).toBeGreaterThan(9 + FEET.width / 2);
});

test('a cliff and stairs stop a unit on low ground', () => {
  expect(walk({ x: 0, y: 1 }, 2).y).toBe(8 - FEET.depth / 2);
  expect(walk({ x: 0, y: -1 }, 2, { x: 6, y: 12.5, z: 0 }).y).toBe(11 + FEET.depth / 2);
});
