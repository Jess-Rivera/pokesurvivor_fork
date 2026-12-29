// TEMPORARY: a tree, a boulder, a column and a very large unit, to test what covers what. Delete this file when real
// objects exist. The address http://localhost:5173/?crowd=200 also adds a crowd that walks around.
import { Graphics } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { RoomGrid } from '../data/rooms/room-types.ts';
import { heightAt, middleTile } from '../sim/room/feet.ts';
import { addWall } from '../sim/room/room-grid.ts';
import { addPill } from '../render/draw-pill.ts';
import { TILE_SIZE } from '../render/draw-room.ts';

const TREE = { left: 20, top: 40, height: 3 }; // the height is in levels
const COLUMN = { left: 41, top: 45, height: 4 };
const BOULDER = { left: 33, top: 43, width: 3, depth: 2, height: 1 };
const LARGE_UNIT = { place: { x: 40.5, y: 35.5, z: 0 }, size: { width: 60, height: 72, corner: 20 } };

/** Call it after drawRoom. The objects stop units and shots as walls do, but the room does not draw them. */
export function addStandIns(room: Container, grid: RoomGrid): (seconds: number) => void {
  addObject(grid, { ...TREE, width: 1, depth: 1 });
  const tree = new Graphics()
    .rect(TREE.left + 0.25, TREE.top + 1 - TREE.height, 0.5, TREE.height)
    .fill('#6b4a2f')
    .ellipse(TREE.left + 0.5, TREE.top - TREE.height, 2.5, 2)
    .fill('#2f8f46');
  addSlice(room, tree, TREE.top);

  addObject(grid, { ...COLUMN, width: 1, depth: 1 });
  const column = new Graphics()
    .rect(COLUMN.left, COLUMN.top + 1 - COLUMN.height, 1, COLUMN.height)
    .fill('#b9b3a4')
    .rect(COLUMN.left, COLUMN.top - COLUMN.height, 1, 1)
    .fill('#dcd6c6');
  addSlice(room, column, COLUMN.top);

  // One slice for each row of its base, or the ground of its second row would cover it.
  addObject(grid, BOULDER);
  for (let row = BOULDER.top; row < BOULDER.top + BOULDER.depth; row++) {
    const isFront = row === BOULDER.top + BOULDER.depth - 1;
    const slice = new Graphics().rect(BOULDER.left, row - BOULDER.height, BOULDER.width, 1).fill('#9a9aa6');
    if (isFront) slice.rect(BOULDER.left, row + 1 - BOULDER.height, BOULDER.width, BOULDER.height).fill('#666672');
    addSlice(room, slice, row);
  }

  addPill(room, '#8c6ad9', LARGE_UNIT.size).show(LARGE_UNIT.place, LARGE_UNIT.place.z);
  return addCrowd(room, grid, Number(new URLSearchParams(window.location.search).get('crowd')));
}

function addObject(
  grid: RoomGrid,
  object: { left: number; top: number; width: number; depth: number; height: number }
): void {
  const { left, top, width, depth, height } = object;
  addWall(grid, { left, top, width, height: depth, levels: { from: 0, to: height - 1 } });
}

// The picture is in tiles. The row puts it in the depth order of the room.
function addSlice(room: Container, picture: Graphics, row: number): void {
  picture.scale.set(TILE_SIZE);
  picture.zIndex = row;
  room.addChild(picture);
}

// Only pictures: they walk through everything, and they stand on the ground that is below them.
function addCrowd(room: Container, grid: RoomGrid, count: number): (seconds: number) => void {
  const rows = grid.ground.length;
  const columns = grid.ground[0].length;
  const crowd = Array.from({ length: count }, () => ({
    x: 1 + Math.random() * (columns - 2),
    y: 1 + Math.random() * (rows - 2),
    angle: Math.random() * 2 * Math.PI,
    pill: addPill(room, '#d95a6a'),
  }));
  return (seconds) => {
    for (const unit of crowd) {
      unit.angle += (Math.random() - 0.5) * 0.3;
      unit.x = Math.min(Math.max(unit.x + Math.cos(unit.angle) * 3 * seconds, 1), columns - 1.01);
      unit.y = Math.min(Math.max(unit.y + Math.sin(unit.angle) * 3 * seconds, 1), rows - 1.01);
      const place = { x: unit.x, y: unit.y, z: 0 };
      place.z = heightAt(grid, middleTile(place), place);
      unit.pill.show(place, place.z);
    }
  };
}
