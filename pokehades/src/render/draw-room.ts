// Draws a room in flat colors, in two layers: a checkerboard for the ground, then the walls on top of it.
//
// High ground and walls move up the screen, one tile for each level. The gap that this leaves below is their front.
import { Container, Graphics } from 'pixi.js';
import type { RoomGrid } from '../sim/room/room-grid.ts';

// In art pixels. The room is drawn at this size, and room-zoom.ts makes it larger on the screen.
export const TILE_SIZE = 16;

// The two colors of the checkerboard for levels 0 to 4. Higher is lighter.
const GROUND_COLORS = [
  ['#2f6f5e', '#377d6a'],
  ['#3d7f6b', '#458c76'],
  ['#4a9078', '#529b82'],
  ['#5ba184', '#64ac8e'],
  ['#6cb18f', '#76bc99'],
];
const CLIFF_COLOR = '#1d4238';
const STEP_COLORS = ['#c9b487', '#a08a5f'];
const STEP_HEIGHT = 4; // in art pixels
const WALL_COLOR = '#8a7f6a';
const WALL_FRONT_COLOR = '#5a5144';

export function drawRoom(grid: RoomGrid): Container {
  const room = new Container();
  room.addChild(drawGround(grid), drawWalls(grid)); // the last one is on top
  return room;
}

function drawGround(grid: RoomGrid): Graphics {
  const layer = new Graphics();
  // From the back row to the front row, so high ground covers what is behind it.
  grid.ground.forEach((levels, row) => {
    levels.forEach((level, column) => {
      if (grid.stairs[row][column]) {
        drawStairs(layer, row, column, level, grid.ground[row - 1][column]);
        return;
      }
      // Row plus column is even, then odd, from one tile to the next. That makes the checkerboard.
      drawTile(layer, row - level, column, GROUND_COLORS[level][(row + column) % 2]);

      const levelInFront = grid.ground[row + 1]?.[column] ?? level; // the last row has nothing in front of it
      for (let cliffLevel = levelInFront; cliffLevel < level; cliffLevel++) {
        drawTile(layer, row - cliffLevel, column, CLIFF_COLOR);
      }
    });
  });
  return layer;
}

// On the screen, stairs cover their own tile and the front of the cliff that they climb.
function drawStairs(layer: Graphics, row: number, column: number, fromLevel: number, toLevel: number): void {
  const top = (row - toLevel) * TILE_SIZE;
  const stepCount = ((toLevel - fromLevel + 1) * TILE_SIZE) / STEP_HEIGHT;
  for (let step = 0; step < stepCount; step++) {
    layer.rect(column * TILE_SIZE, top + step * STEP_HEIGHT, TILE_SIZE, STEP_HEIGHT).fill(STEP_COLORS[step % 2]);
  }
}

function drawWalls(grid: RoomGrid): Graphics {
  const layer = new Graphics();
  grid.walls.forEach((walls, row) => {
    walls.forEach((wall, column) => {
      if (!wall) return;
      // The ring has no top level, so it stays flat.
      if (wall.to === Infinity) {
        drawTile(layer, row, column, WALL_COLOR);
        return;
      }
      for (let level = wall.from; level <= wall.to; level++) {
        drawTile(layer, row - level, column, WALL_FRONT_COLOR);
      }
      drawTile(layer, row - wall.to - 1, column, WALL_COLOR);
    });
  });
  return layer;
}

function drawTile(layer: Graphics, row: number, column: number, color: string): void {
  layer.rect(column * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE).fill(color);
}
