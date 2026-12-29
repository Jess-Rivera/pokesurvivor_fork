// The camera: which part of the room the window shows. The part of the room at its center is in the middle of the window.
//
// PixiJS measures in page pixels. With Windows display scaling at 150%, one page pixel is 1.5 monitor pixels. So the
// math here is in monitor pixels, and it divides by devicePixelRatio when it gives a number to PixiJS.
import type { Application, Container, PointData, Size } from 'pixi.js';
import { monitorZoom } from './room-zoom.ts';

// The camera closes about two thirds of its distance to the player in this time. A smaller number follows more tightly.
const FOLLOW_SECONDS = 0.2;

export class Camera {
  private readonly app: Application;
  private room: Container | null = null;
  private roomSize: Size = { width: 0, height: 0 }; // in art pixels
  private center: PointData = { x: 0, y: 0 }; // in art pixels

  constructor(app: Application) {
    this.app = app;
  }

  /** Shows a room from its middle, and destroys the drawing of the room before it. */
  showRoom(room: Container, roomSize: Size): void {
    this.room?.destroy({ children: true });
    this.app.stage.addChild(room);
    this.room = room;
    this.roomSize = roomSize;
    this.lookAt({ x: roomSize.width / 2, y: roomSize.height / 2 });
  }

  /** Makes the canvas as large as the window. Call it when the window changes. */
  fitWindow(): void {
    this.app.renderer.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio);
    this.lookAt(this.center);
  }

  /** Moves a part of the way to this place, in art pixels. Call it in each frame. So the camera trails behind a runner. */
  follow(place: PointData, frameSeconds: number): void {
    const target = this.keepViewInRoom(place);
    // Not a fixed part for each frame, or the camera would be faster on a screen that draws more frames.
    const part = 1 - Math.exp(-frameSeconds / FOLLOW_SECONDS);
    this.lookAt({
      x: this.center.x + (target.x - this.center.x) * part,
      y: this.center.y + (target.y - this.center.y) * part,
    });
  }

  /** Puts this place in the middle of the window, in art pixels. Near the edge of the room, it goes as far as it can. */
  lookAt(center: PointData): void {
    if (!this.room) return;
    const zoom = monitorZoom();
    const { width, height } = this.app.canvas;
    this.center = this.keepViewInRoom(center);

    // Whole monitor pixels, or the art shimmers while it scrolls.
    const left = Math.round(width / 2) - Math.round(this.center.x * zoom);
    const top = Math.round(height / 2) - Math.round(this.center.y * zoom);
    this.room.scale.set(zoom / window.devicePixelRatio);
    this.room.position.set(left / window.devicePixelRatio, top / window.devicePixelRatio);
  }

  private keepViewInRoom(center: PointData): PointData {
    const zoom = monitorZoom();
    const { width, height } = this.app.canvas;
    return {
      x: keepInRoom(center.x, this.roomSize.width, width / zoom),
      y: keepInRoom(center.y, this.roomSize.height, height / zoom),
    };
  }
}

// Stops the center before the window shows the outside of the room. A room that is smaller than the window stays in the
// middle.
function keepInRoom(center: number, roomLength: number, windowLength: number): number {
  if (roomLength <= windowLength) return roomLength / 2;
  return Math.min(Math.max(center, windowLength / 2), roomLength - windowLength / 2);
}
