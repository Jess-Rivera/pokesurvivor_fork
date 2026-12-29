// Draws the grid of a room as a checkerboard in flat colors.
import { Graphics } from 'pixi.js';
import type { RoomGrid } from '../room-grid.ts';

// In art pixels. The room is drawn at this size, and room-zoom.ts makes it larger on the screen.
export const TILE_SIZE = 16;

const FLOOR_COLORS = ['#2f6f5e', '#377d6a'];

export function drawRoom(grid: RoomGrid): Graphics {
  const room = new Graphics();
  grid.forEach((tiles, row) => {
    tiles.forEach((_tile, column) => {
      // Row plus column is even, then odd, from one tile to the next. That makes the checkerboard.
      const color = FLOOR_COLORS[(row + column) % 2];
      room.rect(column * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE).fill(color);
    });
  });
  return room;
}
