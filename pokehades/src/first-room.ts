// The first room: its size, and the walls inside it.
import { addWall, makeRoomGrid } from './room-grid.ts';
import type { RoomGrid, Wall } from './room-grid.ts';

// Different shapes on purpose: in step 5 the art of a wall depends on its neighbors. The middle stays open.
const INSIDE_WALLS: Wall[] = [
  { left: 9, top: 6, width: 2, height: 2, levels: { from: 0, to: 3 } }, // a pillar
  { left: 37, top: 19, width: 2, height: 2, levels: { from: 0, to: 3 } }, // a pillar
  { left: 29, top: 7, width: 9, height: 1, levels: { from: 0, to: 3 } }, // a long wall
  { left: 11, top: 14, width: 1, height: 6, levels: { from: 0, to: 3 } }, // an L: the tall part
  { left: 11, top: 19, width: 6, height: 1, levels: { from: 0, to: 3 } }, // an L: the foot
  { left: 26, top: 20, width: 1, height: 1, levels: { from: 0, to: 3 } }, // one block
];

export function makeFirstRoom(): RoomGrid {
  const grid = makeRoomGrid(48, 27);
  for (const wall of INSIDE_WALLS) addWall(grid, wall);
  return grid;
}
