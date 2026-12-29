// The body of a unit until there is art: a pill about as large as a Charmander.
import { Graphics } from 'pixi.js';
import type { PointData } from 'pixi.js';
import type { Position } from '../sim/room/line-of-fire.ts';
import { TILE_SIZE } from './draw-room.ts';
import { monitorZoom } from './room-zoom.ts';

const PILL = { width: 14, height: 20, corner: 5 }; // in art pixels
const SHADOW = { halfWidth: 7, halfHeight: 3 }; // in art pixels

export function drawPill(color: string): Graphics {
  return new Graphics()
    .roundRect(-PILL.width / 2, -PILL.height, PILL.width, PILL.height, PILL.corner) // its position is its feet
    .fill(color)
    .stroke({ width: 1, color: '#000000' });
}

/** A flat shadow for the ground below a unit. Without it, a jump looks like a walk up the screen. */
export function drawShadow(): Graphics {
  return new Graphics().ellipse(0, 0, SHADOW.halfWidth, SHADOW.halfHeight).fill({ color: '#000000', alpha: 0.35 });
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
