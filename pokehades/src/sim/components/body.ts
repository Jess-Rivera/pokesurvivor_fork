// The data of each thing that moves. The index is the number of the entity: Position.x[unit].
//
// All worlds share these arrays, and each world counts its entities from the start. So only one world can run at a time.

/** The middle of the feet, in tiles. z is the height above the base ground. */
export const Position = { x: [] as number[], y: [] as number[], z: [] as number[] };

/** In tiles for each second. */
export const Velocity = { x: [] as number[], y: [] as number[] };

/**
 * The speed that a fall carries, in tiles for each second. Velocity changes at once, but inertia follows it slowly. So a
 * tap at an edge is a short drop, and a run is a long one.
 */
export const Inertia = { x: [] as number[], y: [] as number[] };

/** How fast the unit walks, in tiles for each second. */
export const WalkSpeed: number[] = [];

/** True from the moment that a unit goes over an edge until it lands. It cannot steer in that time. */
export const InAir: boolean[] = [];

/** How fast the unit falls, in levels for each second. */
export const FallSpeed: number[] = [];
