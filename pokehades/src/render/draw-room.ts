// Draws a room in flat colors: a checkerboard for the ground, and walls.
//
// High ground and walls move up the screen, one tile for each level. The gap that this leaves below is their front.
//
// The room is one list that PixiJS sorts by zIndex, from the back to the front. Each row of tiles is one picture in the
// list, and its zIndex is the number of the row. A unit uses the front of its feet. So a cliff covers a unit behind it.
import { Container, Graphics } from 'pixi.js';
import type { RoomGrid } from '../data/rooms/room-types.ts';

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

/** Things in the room that no row can cover. */
export const ON_TOP = { ghosts: 1000, shotLine: 1001 };

export function drawRoom(grid: RoomGrid): Container {
  const room = new Container({ sortableChildren: true });
  for (let row = 0; row < grid.ground.length; row++) {
    const picture = new Graphics({ zIndex: row });
    drawGround(picture, grid, row);
    drawWalls(picture, grid, row);
    room.addChild(picture);
  }
  return room;
}

function drawGround(picture: Graphics, grid: RoomGrid, row: number): void {
  grid.ground[row].forEach((level, column) => {
    if (grid.stairs[row][column]) {
      drawStairs(picture, row, column, level, grid.ground[row - 1][column]);
      return;
    }
    // Row plus column is even, then odd, from one tile to the next. That makes the checkerboard.
    drawTile(picture, row - level, column, GROUND_COLORS[level][(row + column) % 2]);

    const levelInFront = grid.ground[row + 1]?.[column] ?? level; // the last row has nothing in front of it
    for (let cliffLevel = levelInFront; cliffLevel < level; cliffLevel++) {
      drawTile(picture, row - cliffLevel, column, CLIFF_COLOR);
    }
  });
}

// On the screen, stairs cover their own tile and the front of the cliff that they climb.
function drawStairs(picture: Graphics, row: number, column: number, fromLevel: number, toLevel: number): void {
  const top = (row - toLevel) * TILE_SIZE;
  const stepCount = ((toLevel - fromLevel + 1) * TILE_SIZE) / STEP_HEIGHT;
  for (let step = 0; step < stepCount; step++) {
    picture.rect(column * TILE_SIZE, top + step * STEP_HEIGHT, TILE_SIZE, STEP_HEIGHT).fill(STEP_COLORS[step % 2]);
  }
}

function drawWalls(picture: Graphics, grid: RoomGrid, row: number): void {
  grid.walls[row].forEach((wall, column) => {
    if (!wall) return;
    // The ring has no top level, so it stays flat.
    if (wall.to === Infinity) {
      drawTile(picture, row, column, WALL_COLOR);
      return;
    }
    for (let level = wall.from; level <= wall.to; level++) {
      drawTile(picture, row - level, column, WALL_FRONT_COLOR);
    }
    drawTile(picture, row - wall.to - 1, column, WALL_COLOR);
  });
}

function drawTile(picture: Graphics, row: number, column: number, color: string): void {
  picture.rect(column * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE).fill(color);
}
