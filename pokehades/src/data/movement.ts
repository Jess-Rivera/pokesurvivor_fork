// The numbers that decide how movement feels. Distances are in tiles, and heights are in levels.

// Until each species has its own, all units use these two.
export const WALK_SPEED = 7.7; // in tiles for each second, picked by Jess in the first walk test
export const JUMP_HEIGHT = 1.5;

// The part of a body that touches the room. The width is 12 art pixels, so it fits through a gap of one tile.
export const FEET = { width: 0.75, depth: 0.5 };

export const STAIRS_PACE = 0.8; // the part of the walk speed that is left on stairs
export const INERTIA_SECONDS = 0.2; // a run of this length builds about two thirds of the full inertia
export const GRAVITY = 64; // in levels for each second, each second. A fall of two levels takes a quarter of a second.

// A jump that gets over an edge goes past it this much early. With more, it looks like a push up.
export const LEDGE_HELP = 0.3;

// How much a unit on top of a wall prefers to slide forward. So a jump goes on over a wall of two tiles, and does not
// turn back.
export const WALL_FORWARD_BONUS = 2.5;

export const DASH = {
  startBoost: 3, // added to 1, so a dash starts at 4 times the speed
  fadeSeconds: 0.15, // about two thirds of the boost is gone after this time
  riseShare: 0.25, // the part of the boost that the vertical speed gets. With all of it, a jump climbs four levels.
  lockSeconds: 0.25, // the unit cannot steer in this time
  waitSeconds: 0.2, // from the end of the lock to the next dash. Charges replace this later.
};
