// The dash, which is also the dodge. It multiplies the speed of the unit, and the multiplier fades quickly back to 1.
import type { EntityId } from 'bitecs';
import { DashBoost, Facing, InAir, Inertia, Velocity, WalkSpeed } from '../../components/body.ts';
import { DASH } from '../../data/movement.ts';

// The boost only fades, so its size tells how long ago the dash started.
const boostAfter = (seconds: number) => DASH.startBoost * Math.exp(-seconds / DASH.fadeSeconds);
const BOOST_AT_UNLOCK = boostAfter(DASH.lockSeconds);
const BOOST_AT_READY = boostAfter(DASH.lockSeconds + DASH.waitSeconds);

/** The unit dashes in the direction that it moves in. If it stands still, it uses its walk speed where it faces. */
export function startDash(unit: EntityId): void {
  if (DashBoost[unit] > BOOST_AT_READY) return;
  const speed = InAir[unit] ? Inertia : Velocity;
  if (speed.x[unit] === 0 && speed.y[unit] === 0) {
    Velocity.x[unit] = Facing.x[unit] * WalkSpeed[unit];
    Velocity.y[unit] = Facing.y[unit] * WalkSpeed[unit];
    Inertia.x[unit] = Velocity.x[unit];
    Inertia.y[unit] = Velocity.y[unit];
  }
  DashBoost[unit] = DASH.startBoost;
}

export function isDashLocked(unit: EntityId): boolean {
  return DashBoost[unit] > BOOST_AT_UNLOCK;
}

export function dashMultiplier(unit: EntityId): number {
  return 1 + DashBoost[unit];
}

export function verticalDashMultiplier(unit: EntityId): number {
  return 1 + DashBoost[unit] * DASH.riseShare;
}

export function fadeDash(unit: EntityId, seconds: number): void {
  DashBoost[unit] *= Math.exp(-seconds / DASH.fadeSeconds);
}
