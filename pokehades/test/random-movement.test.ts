// Random walks, jumps and dashes in the two test rooms. A unit must always land, and never on a wall.
import { expect, test } from 'vitest';
import { FIRST_ROOM } from '../src/data/rooms/first-room.ts';
import { LARGE_ROOM } from '../src/data/rooms/large-room.ts';
import { InAir, Position } from '../src/sim/components/body.ts';
import { heightAt, middleTile, tilesUnderFeet } from '../src/sim/room/feet.ts';
import { buildRoom } from '../src/sim/room/room-grid.ts';
import { STEP_SECONDS } from '../src/data/step-rate.ts';
import { stepWorld } from '../src/sim/step.ts';
import { makeWorld, spawnUnit } from '../src/sim/world.ts';

const RUNS = 40; // for each room and each speed
const STEPS = 1800;
const MOST_SECONDS_IN_AIR = 2;
const ROOMS = [
  { name: 'first room', plan: FIRST_ROOM, start: { x: 22.5, y: 23.6, z: 0 } },
  { name: 'large room', plan: LARGE_ROOM, start: { x: 34.5, y: 41.6, z: 0 } },
];

// The same numbers in each run of the test, so a failure comes back.
function makeRandom(seed: number): () => number {
  let state = seed;
  return () => (state = (state * 48271) % 2147483647) / 2147483647;
}

test.each(ROOMS)('a unit always lands on the ground in the $name', ({ plan, start }) => {
  const random = makeRandom(7);
  const grid = buildRoom(plan);
  for (const speed of [4, 7.7, 19]) {
    for (let run = 0; run < RUNS; run++) {
      const world = makeWorld(grid);
      const unit = spawnUnit(world, start, speed, 1.5);
      let direction = { x: 0, y: 0 };
      let stepsInAir = 0;
      for (let step = 0; step < STEPS; step++) {
        if (random() < 0.05) direction = { x: Math.floor(random() * 3) - 1, y: Math.floor(random() * 3) - 1 };
        stepWorld(world, [{ unit, direction, jump: random() < 0.08, dash: random() < 0.05 }]);
        stepsInAir = InAir[unit] ? stepsInAir + 1 : 0;

        const place = { x: Position.x[unit], y: Position.y[unit], z: Position.z[unit] };
        const isStuck = stepsInAir * STEP_SECONDS > MOST_SECONDS_IN_AIR;
        const isOnWall = !InAir[unit] && tilesUnderFeet(place).some((tile) => grid.walls[tile.row][tile.column]);
        const isOffGround = !InAir[unit] && Math.abs(heightAt(grid, middleTile(place), place) - place.z) > 1e-6;
        // One expect for each step would make the test slow.
        if (isStuck || isOnWall || isOffGround) expect({ place, isStuck, isOnWall, isOffGround }).toBe('on the ground');
      }
    }
  }
});
