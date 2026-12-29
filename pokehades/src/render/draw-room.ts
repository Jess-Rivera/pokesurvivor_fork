// Draws a room in flat colors, in two layers: a checkerboard for the ground, then the walls on top of it.
import { Container, Graphics } from 'pixi.js';
import type { RoomGrid } from '../room-grid.ts';

// In art pixels. The room is drawn at this size, and room-zoom.ts makes it larger on the screen.
const TILE_SIZE = 16;

const GROUND_COLORS = ['#2f6f5e', '#377d6a'];
const WALL_COLOR = '#8a7f6a';

export function drawRoom(grid: RoomGrid): Container {
  const room = new Container();
  room.addChild(drawGround(grid), drawWalls(grid)); // the last one is on top
  return room;
}

function drawGround(grid: RoomGrid): Graphics {
  const layer = new Graphics();
  grid.ground.forEach((levels, row) => {
    levels.forEach((_level, column) => {
      // Row plus column is even, then odd, from one tile to the next. That makes the checkerboard.
      drawTile(layer, row, column, GROUND_COLORS[(row + column) % 2]);
    });
  });
  return layer;
}

function drawWalls(grid: RoomGrid): Graphics {
  const layer = new Graphics();
  grid.walls.forEach((walls, row) => {
    walls.forEach((wall, column) => {
      if (wall) drawTile(layer, row, column, WALL_COLOR);
    });
  });
  return layer;
}

function drawTile(layer: Graphics, row: number, column: number, color: string): void {
  layer.rect(column * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE).fill(color);
}
