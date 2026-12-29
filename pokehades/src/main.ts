// The start of the game: makes the canvas, then draws a room in the middle of the window.
import { Application } from 'pixi.js';
import { drawRoom } from './render/draw-room.ts';
import { monitorZoom, showRoom } from './render/room-zoom.ts';
import { makeRoomGrid } from './room-grid.ts';

const app = new Application();

// init gets the graphics card ready, which takes a moment. `await` waits here until it is done.
// autoDensity keeps the canvas the size of the window when the monitor has more pixels than the page.
await app.init({ background: '#14161c', autoDensity: true });
document.body.appendChild(app.canvas);

const room = drawRoom(makeRoomGrid(48, 27));
app.stage.addChild(room);

const updateView = () => showRoom(app, room, monitorZoom());
updateView();
window.addEventListener('resize', updateView);
