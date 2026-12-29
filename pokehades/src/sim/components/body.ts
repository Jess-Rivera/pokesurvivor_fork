// The data of each thing that moves. The index is the number of the entity: Position.x[unit].
//
// All worlds share these arrays, and each world counts its entities from the start. So only one world can run at a time.

/** The middle of the feet, in tiles. z is the height above the base ground. */
export const Position = { x: [] as number[], y: [] as number[], z: [] as number[] };

/** In tiles for each second. */
export const Velocity = { x: [] as number[], y: [] as number[] };

/**
 * The speed that the unit keeps in the air, in tiles for each second. Velocity changes at once, but inertia follows it
 * slowly. So a tap at an edge is a short drop, and a run is a long one. A jump sets it to the full speed.
 */
export const Inertia = { x: [] as number[], y: [] as number[] };

/** The last direction that the unit wanted to go in. Its length is 1. A dash from a stand goes there. */
export const Facing = { x: [] as number[], y: [] as number[] };

/** How fast the unit walks, in tiles for each second. */
export const WalkSpeed: number[] = [];

/** How high the unit jumps, in levels. More than 1 and less than 2, so it climbs one level and never two. */
export const JumpHeight: number[] = [];

/** True from a jump or from the edge of a cliff until the unit lands. It cannot steer in that time. */
export const InAir: boolean[] = [];

/** True while the unit is in the air because of a jump, and not because it walked off an edge. */
export const IsJumping: boolean[] = [];

/** In levels for each second. More than 0 is up. */
export const VerticalSpeed: number[] = [];

/** What a dash adds to the speed: 3 is 4 times the speed, and 0 is no dash. It fades quickly. */
export const DashBoost: number[] = [];
