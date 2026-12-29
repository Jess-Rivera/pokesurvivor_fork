// The type of the world. sim/world.ts makes one.
import type { RoomGrid } from '../data/rooms/room-types.ts';

export type GameWorld = { grid: RoomGrid };
