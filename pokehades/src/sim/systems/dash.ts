// The dash, which is also the dodge. It multiplies the speed of the unit, and the multiplier fades quickly back to 1.
import type { EntityId } from 'bitecs';
import { DashBoost, Facing, InAir, Inertia, Velocity, WalkSpeed } from '../components/body.ts';

const START_BOOST = 3; // added to 1, so a dash starts at 4 times the speed
const FADE_SECONDS = 0.15; // about two thirds of the boost is gone after this time
const RISE_SHARE = 0.25; // the part of the boost that the vertical speed gets. With all of it, a jump climbs four levels.
const LOCK_SECONDS = 0.25; // the unit cannot steer in this time
const WAIT_SECONDS = 0.2; // from the end of the lock to the next dash. Charges replace this later.

// The boost only fades, so its size tells how long ago the dash started.
const boostAfter = (seconds: number) => START_BOOST * Math.exp(-seconds / FADE_SECONDS);
const BOOST_AT_UNLOCK = boostAfter(LOCK_SECONDS);
const BOOST_AT_READY = boostAfter(LOCK_SECONDS + WAIT_SECONDS);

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
  DashBoost[unit] = START_BOOST;
}

export function isDashLocked(unit: EntityId): boolean {
  return DashBoost[unit] > BOOST_AT_UNLOCK;
}

export function dashMultiplier(unit: EntityId): number {
  return 1 + DashBoost[unit];
}

export function verticalDashMultiplier(unit: EntityId): number {
  return 1 + DashBoost[unit] * RISE_SHARE;
}

export function fadeDash(unit: EntityId, seconds: number): void {
  DashBoost[unit] *= Math.exp(-seconds / FADE_SECONDS);
}
