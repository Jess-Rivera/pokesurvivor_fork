// The start of the game: makes the canvas, then shows a room that the player walks in.
import { Application } from 'pixi.js';
import { FIRST_ROOM } from './data/rooms/first-room.ts';
import { LARGE_ROOM } from './data/rooms/large-room.ts';
import { heldDirection, takeDashPress, takeJumpPress } from './input/movement-keys.ts';
import { Camera } from './render/camera.ts';
import { drawPill, drawShadow, toRoomPixels, toSharpPixels } from './render/draw-pill.ts';
import { drawRoom, TILE_SIZE } from './render/draw-room.ts';
import { addShotTester } from './render/temporary-shot-tester.ts';
import { addSpeedKeys } from './render/temporary-speed-keys.ts';
import { Position, WalkSpeed } from './sim/components/body.ts';
import { heightAt, middleTile } from './sim/room/feet.ts';
import type { Position as Place } from './sim/room/line-of-fire.ts';
import { buildRoom } from './sim/room/room-grid.ts';
import type { RoomPlan } from './sim/room/room-grid.ts';
import { StepClock } from './sim/step-clock.ts';
import { stepWorld } from './sim/step.ts';
import { makeWorld, spawnUnit } from './sim/world.ts';

const PLAYER_COLOR = '#ff9a3c';
const START_SPEED = 7.7; // in tiles for each second, picked by Jess in the first walk test
const JUMP_HEIGHT = 1.5; // in levels

const app = new Application();

// init gets the graphics card ready, which takes a moment. `await` waits here until it is done.
// autoDensity keeps the canvas the size of the window when the monitor has more pixels than the page.
await app.init({ background: '#14161c', autoDensity: true });
document.body.appendChild(app.canvas);

const camera = new Camera(app);
camera.fitWindow();
window.addEventListener('resize', () => camera.fitWindow());

// TEMPORARY: two test rooms, each with a start for the player and a target to shoot at. The R key switches between them.
const TEST_ROOMS = [
  { plan: FIRST_ROOM, start: { x: 22.5, y: 23.6, z: 0 }, target: { x: 24.5, y: 18.6, z: 2 } },
  { plan: LARGE_ROOM, start: { x: 34.5, y: 41.6, z: 0 }, target: { x: 36.5, y: 36.6, z: 2 } },
];
let walkSpeed = START_SPEED;
let shownRoom = 0;
let current = openRoom(TEST_ROOMS[shownRoom]);

window.addEventListener('keydown', (event) => {
  if (event.code !== 'KeyR' || event.repeat) return;
  shownRoom = (shownRoom + 1) % TEST_ROOMS.length;
  current = openRoom(TEST_ROOMS[shownRoom]);
});
addSpeedKeys(START_SPEED, (speed) => {
  walkSpeed = speed;
  WalkSpeed[current.player] = speed;
});

app.ticker.add((ticker) => current.showFrame(ticker.deltaMS / 1000));

function openRoom({ plan, start, target }: { plan: RoomPlan; start: Place; target: Place }) {
  const grid = buildRoom(plan);
  const world = makeWorld(grid);
  const player = spawnUnit(world, start, walkSpeed, JUMP_HEIGHT);

  const room = drawRoom(grid);
  const drawShotTo = addShotTester(room, grid, target);
  const pill = drawPill(PLAYER_COLOR);
  const shadow = drawShadow();
  room.addChild(shadow, pill);
  camera.showRoom(room, { width: plan.width * TILE_SIZE, height: plan.height * TILE_SIZE });
  camera.lookAt(toRoomPixels(start));

  const clock = new StepClock();
  let before = start;
  const showFrame = (seconds: number) => {
    const share = clock.advance(seconds, () => {
      before = placeOf(player);
      stepWorld(world, [{ unit: player, direction: heldDirection(), jump: takeJumpPress(), dash: takeDashPress() }]);
    });
    // The screen draws at a different rate than the steps, so show a place between the last two steps.
    const shown = placeBetween(before, placeOf(player), share);
    pill.position.copyFrom(toSharpPixels(shown));
    // The camera follows the ground, or it would go up and down with each jump.
    const ground = { ...shown, z: heightAt(grid, middleTile(shown), shown) };
    shadow.position.copyFrom(toSharpPixels(ground));
    camera.follow(toRoomPixels(ground), seconds);
    drawShotTo(shown);
  };
  return { player, showFrame };
}

function placeOf(unit: number): Place {
  return { x: Position.x[unit], y: Position.y[unit], z: Position.z[unit] };
}

function placeBetween(from: Place, to: Place, share: number): Place {
  return {
    x: from.x + (to.x - from.x) * share,
    y: from.y + (to.y - from.y) * share,
    z: from.z + (to.z - from.z) * share,
  };
}
