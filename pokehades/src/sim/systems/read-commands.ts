// Turns the commands into velocity. The player, a script and the AI all send the same commands.
import type { EntityId } from 'bitecs';
import { Facing, InAir, Velocity, WalkSpeed } from '../../components/body.ts';
import type { GameWorld } from '../../components/game-world.ts';
import { isDashLocked, startDash } from './dash.ts';
import { startJump } from './move-bodies.ts';

/**
 * Walk in this direction until the next command. A length of 0 is a stop, and 1 or more is full speed. `jump`
 * and `dash` are true in the step of the button press.
 */
export type MoveCommand = { unit: EntityId; direction: { x: number; y: number }; jump?: boolean; dash?: boolean };

// Full speed at once and a stop at once, with no slide.
export function readCommands(world: GameWorld, commands: MoveCommand[]): void {
  for (const { unit, direction, jump, dash } of commands) {
    const length = Math.hypot(direction.x, direction.y);
    if (length > 0) {
      Facing.x[unit] = direction.x / length;
      Facing.y[unit] = direction.y / length;
    }
    // A jump, a fall and a dash keep the direction that they started with.
    if (!InAir[unit] && !isDashLocked(unit)) {
      const tooLong = Math.max(1, length);
      Velocity.x[unit] = (direction.x / tooLong) * WalkSpeed[unit];
      Velocity.y[unit] = (direction.y / tooLong) * WalkSpeed[unit];
    }
    if (dash) startDash(unit);
    if (jump && !InAir[unit]) startJump(world.grid, unit);
  }
}
