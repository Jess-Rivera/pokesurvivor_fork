// The rules of the dash: it multiplies the speed of the unit for a short time, on the ground and in the air.
import { expect, test } from 'vitest';
import { InAir, Position } from '../../components/body.ts';
import { buildRoom } from '../room/room-grid.ts';
import type { RoomPlan } from '../../data/rooms/room-types.ts';
import { stepWorld } from '../step.ts';
import { makeWorld, spawnUnit } from '../world.ts';

const WALK_SPEED = 7.7;
const JUMP_HEIGHT = 1.5;
const EAST = { x: 1, y: 0 };
const STILL = { x: 0, y: 0 };

// Two islands of two levels with a gap of five tiles, and a wall of one tile in row 10.
const PLAN: RoomPlan = {
  width: 40,
  height: 14,
  walls: [{ left: 30, top: 10, width: 1, height: 3, levels: { from: 0, to: 1 } }],
  highGround: [
    { left: 1, top: 2, width: 8, height: 4, level: 2 },
    { left: 14, top: 2, width: 8, height: 4, level: 2 },
  ],
  stairs: [],
};
const FLAT_START = { x: 2.5, y: 8.5, z: 0 };

function spawn(start: { x: number; y: number; z: number }, walkSpeed = WALK_SPEED) {
  const world = makeWorld(buildRoom(PLAN));
  return { world, unit: spawnUnit(world, start, walkSpeed, JUMP_HEIGHT) };
}

test('a dash goes clearly further than a walk, also for a fast unit', () => {
  const distance = (walkSpeed: number, dash: boolean) => {
    const { world, unit } = spawn(FLAT_START, walkSpeed);
    for (let step = 0; step < 15; step++) stepWorld(world, [{ unit, direction: EAST, dash: dash && step === 0 }]);
    return Position.x[unit] - FLAT_START.x;
  };
  for (const speed of [WALK_SPEED, 2.5 * WALK_SPEED]) {
    expect(distance(speed, true)).toBeGreaterThan(1.5 * distance(speed, false));
  }
});

test('a unit that stands still dashes in its last direction, and then it stops', () => {
  const { world, unit } = spawn(FLAT_START);
  stepWorld(world, [{ unit, direction: EAST }]);
  stepWorld(world, [{ unit, direction: STILL }]);
  const before = Position.x[unit];
  stepWorld(world, [{ unit, direction: STILL, dash: true }]);
  for (let step = 0; step < 60; step++) stepWorld(world, [{ unit, direction: STILL }]);
  const after = Position.x[unit];
  expect(after).toBeGreaterThan(before + 2);
  stepWorld(world, [{ unit, direction: STILL }]);
  expect(Position.x[unit]).toBe(after);
});

test('an early dash makes a jump higher and longer than a late one', () => {
  const jumpWithDashAt = (dashStep: number) => {
    const { world, unit } = spawn(FLAT_START);
    let height = 0;
    let step = 0;
    do {
      stepWorld(world, [{ unit, direction: EAST, jump: step === 0, dash: step === dashStep }]);
      height = Math.max(height, Position.z[unit]);
      step++;
    } while (InAir[unit]);
    return { height, x: Position.x[unit], steps: step };
  };
  const early = jumpWithDashAt(0);
  const late = jumpWithDashAt(20);
  expect(early.height).toBeGreaterThan(late.height);
  expect(early.x).toBeGreaterThan(late.x);
  expect(late.steps).toBeLessThan(jumpWithDashAt(-1).steps); // on the way down, a dash lands sooner
});

test('only a jump and a dash together cross the gap to an island', () => {
  const isAcross = (jump: boolean, dash: boolean) => {
    const { world, unit } = spawn({ x: 8.5, y: 4, z: 2 });
    for (let step = 0; step < 60; step++) {
      stepWorld(world, [{ unit, direction: EAST, jump: jump && step === 0, dash: dash && step === 0 }]);
    }
    return Position.z[unit] === 2;
  };
  expect(isAcross(true, false)).toBe(false);
  expect(isAcross(false, true)).toBe(false);
  expect(isAcross(true, true)).toBe(true);
});

test('a very fast dash does not go through a thin wall', () => {
  const { world, unit } = spawn({ x: 28.3, y: 11, z: 0 }, 40);
  for (let step = 0; step < 30; step++) stepWorld(world, [{ unit, direction: EAST, dash: step === 0 }]);
  expect(Position.x[unit]).toBeLessThan(30);
});

test('a jump and a dash that get over a cliff do not stop at its edge', () => {
  const { world, unit } = spawn({ x: 11, y: 4, z: 0 });
  let slowest = Infinity;
  for (let step = 0; step < 15; step++) {
    const before = Position.x[unit];
    stepWorld(world, [{ unit, direction: EAST, jump: step === 0, dash: step === 0 }]);
    slowest = Math.min(slowest, Position.x[unit] - before);
  }
  expect(Position.z[unit]).toBeGreaterThanOrEqual(2);
  expect(slowest).toBeGreaterThan(WALK_SPEED / 60);
});

test('a jump and a dash go over a wall, and nothing can stand on it', () => {
  const over = spawn({ x: 28, y: 11.5, z: 0 });
  for (let step = 0; step < 60; step++) {
    stepWorld(over.world, [{ unit: over.unit, direction: EAST, jump: step === 0, dash: step === 0 }]);
  }
  expect(Position.x[over.unit]).toBeGreaterThan(31);

  const onTop = spawn({ x: 30.4, y: 11.5, z: 3 });
  InAir[onTop.unit] = true;
  for (let step = 0; step < 60; step++) stepWorld(onTop.world, [{ unit: onTop.unit, direction: STILL }]);
  expect(InAir[onTop.unit]).toBe(false);
  expect(Position.z[onTop.unit]).toBe(0);
  expect(Position.x[onTop.unit]).toBeLessThan(30);
});
