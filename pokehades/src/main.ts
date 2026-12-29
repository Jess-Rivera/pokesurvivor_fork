// The start of the game: makes the canvas, then shows a room that the camera can move across.
import { Application } from 'pixi.js';
import { FIRST_ROOM } from './data/rooms/first-room.ts';
import { LARGE_ROOM } from './data/rooms/large-room.ts';
import { heldDirection } from './input/movement-keys.ts';
import { Camera } from './render/camera.ts';
import { drawRoom, TILE_SIZE } from './render/draw-room.ts';
import { addShotTester } from './render/temporary-shot-tester.ts';
import type { Position } from './sim/room/line-of-fire.ts';
import { buildRoom } from './sim/room/room-grid.ts';
import type { RoomPlan } from './sim/room/room-grid.ts';

const CAMERA_SPEED = 20 * TILE_SIZE; // in art pixels for each second

const app = new Application();

// init gets the graphics card ready, which takes a moment. `await` waits here until it is done.
// autoDensity keeps the canvas the size of the window when the monitor has more pixels than the page.
await app.init({ background: '#14161c', autoDensity: true });
document.body.appendChild(app.canvas);

const camera = new Camera(app);
camera.fitWindow();
window.addEventListener('resize', () => camera.fitWindow());

app.ticker.add((ticker) => {
  const direction = heldDirection();
  if (direction.x === 0 && direction.y === 0) return;
  const distance = CAMERA_SPEED * (ticker.deltaMS / 1000);
  camera.moveBy(direction.x * distance, direction.y * distance);
});

// TEMPORARY: two test rooms, each with a shot tester. The R key switches between them.
const testRooms = [
  prepareTestRoom(FIRST_ROOM, [
    { x: 22.5, y: 23.6, z: 0 },
    { x: 24.5, y: 18.6, z: 2 },
  ]),
  prepareTestRoom(LARGE_ROOM, [
    { x: 34.5, y: 41.6, z: 0 },
    { x: 36.5, y: 36.6, z: 2 },
  ]),
];
let shownRoom = 0;
const showTestRoom = () => camera.showRoom(testRooms[shownRoom].room, testRooms[shownRoom].size);
showTestRoom();
window.addEventListener('keydown', (event) => {
  if (event.code !== 'KeyR' || event.repeat) return;
  shownRoom = (shownRoom + 1) % testRooms.length;
  showTestRoom();
});

function prepareTestRoom(plan: RoomPlan, markers: Position[]) {
  const grid = buildRoom(plan);
  const room = drawRoom(grid);
  addShotTester(room, grid, markers);
  return { room, size: { width: plan.width * TILE_SIZE, height: plan.height * TILE_SIZE } };
}
