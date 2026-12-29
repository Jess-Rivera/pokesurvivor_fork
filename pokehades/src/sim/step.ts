// One step of the sim. The spec has the order of the systems: docs/specs/engine/ecs-architecture.md, "System order".
import type { GameWorld } from '../components/game-world.ts';
import { STEP_SECONDS } from '../data/step-rate.ts';
import { moveBodies } from './systems/move-bodies.ts';
import { readCommands } from './systems/read-commands.ts';
import type { MoveCommand } from './systems/read-commands.ts';

export function stepWorld(world: GameWorld, commands: MoveCommand[]): void {
  readCommands(world, commands);
  moveBodies(world, STEP_SECONDS);
}
