// Turns the commands into velocity. The player, a script and the AI all send the same commands.
import type { EntityId } from 'bitecs';
import { InAir, Velocity, WalkSpeed } from '../components/body.ts';

/** Walk in this direction until the next command. A length of 0 is a stop, and 1 or more is full speed. */
export type MoveCommand = { unit: EntityId; direction: { x: number; y: number } };

// Full speed at once and a stop at once, with no slide.
export function readCommands(commands: MoveCommand[]): void {
  for (const { unit, direction } of commands) {
    if (InAir[unit]) continue; // a fall keeps the direction that it started with
    const tooLong = Math.max(1, Math.hypot(direction.x, direction.y));
    Velocity.x[unit] = (direction.x / tooLong) * WalkSpeed[unit];
    Velocity.y[unit] = (direction.y / tooLong) * WalkSpeed[unit];
  }
}
