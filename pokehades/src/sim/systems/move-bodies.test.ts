// The rules of walking: walls, cliffs, stairs and falls.
import { expect, test } from 'vitest';
import { InAir, Position } from '../components/body.ts';
import { FEET } from '../room/feet.ts';
import { buildRoom } from '../room/room-grid.ts';
import type { RoomPlan } from '../room/room-grid.ts';
import { STEP_SECONDS, stepWorld } from '../step.ts';
import { makeWorld, spawnUnit } from '../world.ts';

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

test('a cliff stops a unit on low ground', () => {
  const end = walk({ x: 0, y: 1 }, 2, { x: 5.5, y: 6.5, z: 0 });
  expect(end).toEqual({ x: 5.5, y: 8 - FEET.depth / 2, z: 0 });
});

test('stairs go up to the plateau and down again, slower than flat ground', () => {
  const flat = walk({ x: 0, y: -1 }, 0.2, { x: 10, y: 12.5, z: 0 });
  expect(flat.y).toBeCloseTo(12.5 - WALK_SPEED * 0.2);

  const onStairs = { x: 6, y: 10.9, z: 0.2 };
  expect(onStairs.y - walk({ x: 0, y: -1 }, 0.1, onStairs).y).toBeLessThan(WALK_SPEED * 0.1);

  const top = walk({ x: 0, y: -1 }, 0.8, { x: 6, y: 11.5, z: 0 });
  expect(top.z).toBe(2);
  expect(walk({ x: 0, y: 1 }, 1, top).z).toBe(0);
});

test('the sides of the stairs stop a unit, from the ground and from the stairs', () => {
  expect(walk({ x: 1, y: 0 }, 1, { x: 3.5, y: 10.5, z: 0 }).x).toBe(5 - FEET.width / 2);
  expect(walk({ x: 1, y: 0 }, 1, { x: 6, y: 10.5, z: 1 }).x).toBe(7 - FEET.width / 2);
});

test('a unit that walks up the stairs half beside them gets onto them', () => {
  expect(walk({ x: 0, y: -1 }, 0.8, { x: 5.1, y: 11.5, z: 0 }).z).toBe(2);
});

test('a unit falls from a cliff only when its middle is past the edge', () => {
  const start = { x: 10, y: 9.5, z: 2 };
  expect(walk({ x: 0, y: 1 }, 0.05, start).z).toBe(2);
  const end = walk({ x: 0, y: 1 }, 0.6, start);
  expect(end.z).toBe(0);
  expect(end.y).toBeGreaterThan(10 + FEET.depth / 2);
});

test('a unit cannot steer while it falls', () => {
  const world = makeWorld(buildRoom(PLAN));
  const unit = spawnUnit(world, { x: 10, y: 9.95, z: 2 }, WALK_SPEED);
  stepWorld(world, [{ unit, direction: { x: 0, y: 1 } }]);
  while (InAir[unit]) stepWorld(world, [{ unit, direction: { x: 1, y: 0 } }]);
  expect(Position.z[unit]).toBe(0);
  expect(Position.x[unit]).toBe(10);
});

test('a run carries a unit further from a cliff than a tap', () => {
  const fallDistance = (startY: number) => {
    const world = makeWorld(buildRoom(PLAN));
    const unit = spawnUnit(world, { x: 10, y: startY, z: 2 }, WALK_SPEED);
    while (!InAir[unit]) stepWorld(world, [{ unit, direction: { x: 0, y: 1 } }]);
    while (InAir[unit]) stepWorld(world, []);
    return Position.y[unit] - 10;
  };
  expect(fallDistance(8.3)).toBeGreaterThan(2 * fallDistance(9.95));
});
