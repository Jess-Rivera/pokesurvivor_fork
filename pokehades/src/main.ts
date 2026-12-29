// The start of the game: PixiJS makes a canvas that fills the window, in one color.
import { Application } from 'pixi.js';

const app = new Application();

// init gets the graphics card ready, which takes a moment. `await` waits here until it is done.
await app.init({ background: '#2f6f5e', resizeTo: window });

document.body.appendChild(app.canvas);
