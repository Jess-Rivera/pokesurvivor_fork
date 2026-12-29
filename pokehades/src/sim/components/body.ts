// The data of each thing that moves. The index is the number of the entity: Position.x[unit].
//
// All worlds share these arrays, and each world counts its entities from the start. So only one world can run at a time.

/** The middle of the feet, in tiles. z is the height above the base ground. */
export const Position = { x: [] as number[], y: [] as number[], z: [] as number[] };

/** In tiles for each second. */
export const Velocity = { x: [] as number[], y: [] as number[] };

/** How fast the unit walks, in tiles for each second. */
export const WalkSpeed: number[] = [];
