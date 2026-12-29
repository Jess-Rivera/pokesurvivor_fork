// TEMPORARY: a target to drag, and the straight shot from the player to it. Green gets there, red is stopped.
// Delete this file when real shots exist.
import { Graphics } from 'pixi.js';
import type { Container, PointData } from 'pixi.js';
import type { Position } from '../data/position.ts';
import type { RoomGrid } from '../data/rooms/room-types.ts';
import { SHOT_HEIGHT } from '../data/shots.ts';
import { findShotBlock } from '../sim/room/line-of-fire.ts';
import { addPill, toRoomPixels } from '../render/draw-pill.ts';
import { ON_TOP, TILE_SIZE } from '../render/draw-room.ts';

const CLEAR_COLOR = '#7dff6a';
const BLOCKED_COLOR = '#ff4d4d';
const TARGET_COLOR = '#ffe14d';
const GRAB_DISTANCE = 24; // in art pixels

/** Adds the target, and gives a function that draws the shot again. Call it in each frame with the place of the player. */
export function addShotTester(room: Container, grid: RoomGrid, targetStart: Position): (player: Position) => void {
  let target = targetStart;
  let isDragged = false;

  const line = new Graphics({ zIndex: ON_TOP.shotLine });
  room.addChild(line);
  const pill = addPill(room, TARGET_COLOR);
  pill.show(target, target.z);

  room.eventMode = 'static';
  room.on('pointerdown', (event) => {
    isDragged = distance(toRoomPixels(target), room.toLocal(event.global)) < GRAB_DISTANCE;
  });
  room.on('globalpointermove', (event) => {
    if (!isDragged) return;
    const place = findGroundUnder(grid, room.toLocal(event.global));
    if (!place) return;
    target = place;
    pill.show(target, target.z);
  });
  const drop = () => (isDragged = false);
  room.on('pointerup', drop);
  room.on('pointerupoutside', drop);

  return (player) => drawShot(line, grid, player, target);
}

function drawShot(line: Graphics, grid: RoomGrid, player: Position, target: Position): void {
  const [start, end] = [player, target].map((feet) => ({ ...feet, z: feet.z + SHOT_HEIGHT }));
  const block = findShotBlock(grid, start, end);
  const from = toRoomPixels(start);
  const to = toRoomPixels(end);

  line.clear();
  line.moveTo(from.x, from.y).lineTo(to.x, to.y);
  line.stroke({ width: 2, color: block ? BLOCKED_COLOR : CLEAR_COLOR });
  if (block) {
    const stop = toRoomPixels(block);
    line.circle(stop.x, stop.y, 4).fill(BLOCKED_COLOR).stroke({ width: 1, color: '#ffffff' });
  }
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
