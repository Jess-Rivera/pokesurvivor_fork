// The first room. It fits on the screen.
import type { RoomPlan } from '../../sim/room/room-grid.ts';

export const FIRST_ROOM: RoomPlan = {
  width: 48,
  height: 27,
  // Different shapes on purpose: in step 5 the art of a wall depends on its neighbors.
  walls: [
    { left: 9, top: 6, width: 2, height: 2, levels: { from: 0, to: 1 } }, // a pillar
    { left: 37, top: 19, width: 2, height: 2, levels: { from: 0, to: 1 } }, // a pillar
    { left: 29, top: 7, width: 9, height: 1, levels: { from: 0, to: 1 } }, // a long wall
    { left: 11, top: 14, width: 1, height: 6, levels: { from: 0, to: 1 } }, // an L: the tall part
    { left: 11, top: 19, width: 6, height: 1, levels: { from: 0, to: 1 } }, // an L: the foot
    { left: 26, top: 23, width: 1, height: 1, levels: { from: 0, to: 1 } }, // one block
  ],
  highGround: [
    { left: 18, top: 12, width: 18, height: 8, level: 2 }, // the plateau
    { left: 26, top: 12, width: 10, height: 4, level: 4 }, // the second plateau on it
    { left: 31, top: 16, width: 5, height: 4, level: 4 }, // its arm to the front edge, which makes a cliff of four levels
  ],
  stairs: [
    { left: 20, top: 20, width: 3, height: 1 }, // level 0 to 2
    { left: 27, top: 16, width: 2, height: 1 }, // level 2 to 4
  ],
};
