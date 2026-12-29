// Turns the commands into velocity. The player, a script and the AI all send the same commands.
import type { EntityId } from 'bitecs';
import { InAir, Velocity, WalkSpeed } from '../components/body.ts';
import type { GameWorld } from '../world.ts';
import { startJump } from './move-bodies.ts';

/**
 * Walk in this direction until the next command. A length of 0 is a stop, and 1 or more is full speed. With `jump`, the
 * unit also jumps in that direction.
 */
export type MoveCommand = { unit: EntityId; direction: { x: number; y: number }; jump?: boolean };

// Full speed at once and a stop at once, with no slide.
export function readCommands(world: GameWorld, commands: MoveCommand[]): void {
  for (const { unit, direction, jump } of commands) {
    if (InAir[unit]) continue; // a jump and a fall keep the direction that they started with
    const tooLong = Math.max(1, Math.hypot(direction.x, direction.y));
    Velocity.x[unit] = (direction.x / tooLong) * WalkSpeed[unit];
    Velocity.y[unit] = (direction.y / tooLong) * WalkSpeed[unit];
    if (jump) startJump(world.grid, unit);
  }
}
