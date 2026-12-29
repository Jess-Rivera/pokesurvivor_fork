// TEMPORARY: two markers to drag, and the straight shot between them. Green gets there, red is stopped.
// Delete this file when real shots exist.
import { Graphics } from 'pixi.js';
import type { Application, Container, PointData } from 'pixi.js';
import { findShotBlock, SHOT_HEIGHT } from '../line-of-fire.ts';
import type { Position } from '../line-of-fire.ts';
import type { RoomGrid } from '../room-grid.ts';
import { TILE_SIZE } from './draw-room.ts';

const CLEAR_COLOR = '#7dff6a';
const BLOCKED_COLOR = '#ff4d4d';
const MARKER_COLORS = ['#ff9a3c', '#ffe14d'];
const GRAB_DISTANCE = 24; // in art pixels

export function addShotTester(app: Application, room: Container, grid: RoomGrid): void {
  // The feet of the two markers: where Charmander and Pikachu stand in the test picture.
  const markers: Position[] = [
    { x: 22.5, y: 23.6, z: 0 },
    { x: 24.5, y: 18.6, z: 2 },
  ];
  let dragged = -1;

  const drawing = new Graphics();
  room.addChild(drawing);
  const redraw = () => drawTester(drawing, grid, markers);
  redraw();

  app.stage.eventMode = 'static';
  app.stage.hitArea = app.screen;
  app.stage.on('pointerdown', (event) => {
    const pointer = room.toLocal(event.global);
    dragged = markers.findIndex((marker) => distance(toScreen(marker), pointer) < GRAB_DISTANCE);
  });
  app.stage.on('pointermove', (event) => {
    if (dragged === -1) return;
    const place = findGroundUnder(grid, room.toLocal(event.global));
    if (!place) return;
    markers[dragged] = place;
    redraw();
  });
  const drop = () => (dragged = -1);
  app.stage.on('pointerup', drop);
  app.stage.on('pointerupoutside', drop);
}

function drawTester(drawing: Graphics, grid: RoomGrid, markers: Position[]): void {
  const [start, end] = markers.map((feet) => ({ ...feet, z: feet.z + SHOT_HEIGHT }));
  const block = findShotBlock(grid, start, end);
  const from = toScreen(start);
  const to = toScreen(end);

  drawing.clear();
  drawing.moveTo(from.x, from.y).lineTo(to.x, to.y);
  drawing.stroke({ width: 2, color: block ? BLOCKED_COLOR : CLEAR_COLOR });
  if (block) {
    const stop = toScreen(block);
    drawing.circle(stop.x, stop.y, 4).fill(BLOCKED_COLOR).stroke({ width: 1, color: '#ffffff' });
  }
  markers.forEach((feet, index) => {
    const { x, y } = toScreen(feet);
    // About as large as a Charmander, with the feet at the bottom.
    drawing
      .roundRect(x - 7, y - 20, 14, 20, 5)
      .fill(MARKER_COLORS[index])
      .stroke({ width: 1, color: '#000000' });
  });
}

// From a place in the room to art pixels in the drawing. Height moves it up the screen.
function toScreen(position: Position): PointData {
  return { x: position.x * TILE_SIZE, y: (position.y - position.z) * TILE_SIZE };
}

// The open ground that the player sees at a point. High ground covers what is behind it, so the highest level wins.
// Null on a wall, on stairs and on the front of a cliff.
function findGroundUnder(grid: RoomGrid, point: PointData): Position | null {
  const x = point.x / TILE_SIZE;
  const column = Math.floor(x);
  for (let level = Math.max(...grid.ground.flat()); level >= 0; level--) {
    const y = point.y / TILE_SIZE + level;
    const row = Math.floor(y);
    if (grid.ground[row]?.[column] !== level) continue;
    return grid.walls[row][column] || grid.stairs[row][column] ? null : { x, y, z: level };
  }
  return null;
}

function distance(a: PointData, b: PointData): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
