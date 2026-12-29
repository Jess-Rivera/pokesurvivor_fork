// A test room of the largest size that fits in a cell, to scroll around in.
import type { RoomPlan } from '../../sim/room/room-grid.ts';

export const LARGE_ROOM: RoomPlan = {
  width: 64,
  height: 64,
  walls: [
    { left: 28, top: 12, width: 2, height: 6, levels: { from: 0, to: 1 } },
    { left: 30, top: 22, width: 9, height: 1, levels: { from: 0, to: 1 } },
    { left: 14, top: 28, width: 1, height: 8, levels: { from: 0, to: 1 } }, // an L: the tall part
    { left: 14, top: 35, width: 6, height: 1, levels: { from: 0, to: 1 } }, // an L: the foot
    { left: 46, top: 28, width: 2, height: 2, levels: { from: 0, to: 1 } },
    { left: 54, top: 32, width: 2, height: 2, levels: { from: 0, to: 1 } },
    { left: 28, top: 48, width: 8, height: 1, levels: { from: 0, to: 1 } },
    { left: 26, top: 58, width: 2, height: 2, levels: { from: 0, to: 1 } },
  ],
  highGround: [
    { left: 39, top: 39, width: 3, height: 3, level: 1 }, // a hill that has no stairs, so it needs a jump
    { left: 36, top: 38, width: 2, height: 2, level: 1 }, // a step to the plateau in the middle
    { left: 8, top: 10, width: 16, height: 9, level: 2 },
    { left: 38, top: 8, width: 18, height: 12, level: 2 },
    { left: 46, top: 8, width: 10, height: 6, level: 4 },
    { left: 24, top: 28, width: 14, height: 10, level: 2 },
    { left: 6, top: 44, width: 14, height: 10, level: 2 },
    { left: 6, top: 44, width: 6, height: 5, level: 4 },
    { left: 25, top: 50, width: 3, height: 3, level: 2 }, // an island: only a jump and a dash together get there
    { left: 44, top: 42, width: 12, height: 12, level: 2 },
  ],
  stairs: [
    { left: 14, top: 19, width: 3, height: 1 },
    { left: 42, top: 20, width: 3, height: 1 },
    { left: 49, top: 14, width: 3, height: 1 },
    { left: 30, top: 38, width: 3, height: 1 },
    { left: 12, top: 54, width: 3, height: 1 },
    { left: 8, top: 49, width: 2, height: 1 },
    { left: 48, top: 54, width: 3, height: 1 },
  ],
};
