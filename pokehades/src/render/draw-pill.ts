// The body of a unit until there is art: a pill about as large as a Charmander.
import { Graphics } from 'pixi.js';
import type { Container, PointData } from 'pixi.js';
import type { Position } from '../sim/room/line-of-fire.ts';
import { ON_TOP, TILE_SIZE } from './draw-room.ts';
import { monitorZoom } from './room-zoom.ts';

const PILL = { width: 14, height: 20, corner: 5 }; // in art pixels
const SHADOW = { halfHeight: 3, alpha: 0.35 }; // in art pixels

// How far the front of the feet is from their middle, in tiles. It must be less than half of FEET.depth. If not, a unit
// that touches the back of a cliff would be drawn in front of it.
const FEET_FRONT = 0.2;
const GHOST_ALPHA = 0.35;

export type Pill = { show(place: Position, groundHeight: number): void };

/**
 * Adds a pill to the room, with its shadow and its ghost. The ghost is a faint copy that nothing covers. On top of the
 * pill it is invisible, because it has the same colors. Behind a cliff, only the ghost shows.
 */
export function addPill(room: Container, color: string, size = PILL): Pill {
  // A flat shadow on the ground. Without it, a jump looks like a walk up the screen.
  const shadow = new Graphics()
    .ellipse(0, 0, size.width / 2, SHADOW.halfHeight)
    .fill({ color: '#000000', alpha: SHADOW.alpha });
  const body = drawPill(color, size);
  const ghost = drawPill(color, size);
  ghost.alpha = GHOST_ALPHA;
  ghost.zIndex = ON_TOP.ghosts;
  room.addChild(shadow, body, ghost);

  const show = (place: Position, groundHeight: number) => {
    shadow.position.copyFrom(toSharpPixels({ ...place, z: groundHeight }));
    body.position.copyFrom(toSharpPixels(place));
    ghost.position.copyFrom(body.position);
    body.zIndex = place.y + FEET_FRONT;
    shadow.zIndex = body.zIndex;
  };
  return { show };
}

function drawPill(color: string, size: typeof PILL): Graphics {
  return new Graphics()
    .roundRect(-size.width / 2, -size.height, size.width, size.height, size.corner) // its position is its feet
    .fill(color)
    .stroke({ width: 1, color: '#000000' });
}

/** From a place in the room to art pixels in the drawing. Height moves it up the screen. */
export function toRoomPixels(place: Position): PointData {
  return { x: place.x * TILE_SIZE, y: (place.y - place.z) * TILE_SIZE };
}

/** The same place, moved to the nearest whole monitor pixel. Without this, a pill shakes against the ground. */
export function toSharpPixels(place: Position): PointData {
  const zoom = monitorZoom();
  const { x, y } = toRoomPixels(place);
  return { x: Math.round(x * zoom) / zoom, y: Math.round(y * zoom) / zoom };
}
