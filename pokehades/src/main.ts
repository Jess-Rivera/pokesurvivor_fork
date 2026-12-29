// The start of the game: makes the canvas, then draws a room in the middle of the window.
import { Application } from 'pixi.js';
import { makeFirstRoom } from './first-room.ts';
import { drawRoom } from './render/draw-room.ts';
import { monitorZoom, showRoom } from './render/room-zoom.ts';
import { addShotTester } from './render/temporary-shot-tester.ts';

const app = new Application();

// init gets the graphics card ready, which takes a moment. `await` waits here until it is done.
// autoDensity keeps the canvas the size of the window when the monitor has more pixels than the page.
await app.init({ background: '#14161c', autoDensity: true });
document.body.appendChild(app.canvas);

const grid = makeFirstRoom();
const room = drawRoom(grid);
app.stage.addChild(room);

const updateView = () => showRoom(app, room, monitorZoom());
updateView();
window.addEventListener('resize', updateView);

addShotTester(app, room, grid);
