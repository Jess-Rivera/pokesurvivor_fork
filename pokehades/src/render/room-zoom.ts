// The zoom of a room. It depends on the monitor and not on the window.
// So a larger window shows more of the room, and the art pixels keep their size.
//
// The zoom is the number of monitor pixels for each art pixel. A whole number keeps the pixel art sharp: at 3.5, some
// art pixels would be 3 wide and others 4.

// The least that a full screen shows of the room, in art pixels: 48 x 27 tiles. A larger view gives a smaller zoom.
// This size gives 2x at 1080p, 3x at 1440p and 5x at 4K.
const FULL_SCREEN_VIEW = { width: 768, height: 432 };

// The browser rounds the size of the monitor, so an exact 3 can arrive as 2.9996. This keeps it a 3.
const ROUNDING_ROOM = 0.01;

/** The largest whole zoom at which the full-screen view fits on this monitor. */
export function monitorZoom(): number {
  const monitorWidth = window.screen.width * window.devicePixelRatio;
  const monitorHeight = window.screen.height * window.devicePixelRatio;
  const exactZoom = Math.min(monitorWidth / FULL_SCREEN_VIEW.width, monitorHeight / FULL_SCREEN_VIEW.height);
  return Math.max(1, Math.floor(exactZoom + ROUNDING_ROOM));
}
