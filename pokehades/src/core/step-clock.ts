// Turns the frames of the screen, which have different lengths, into steps of one length.
import { STEP_SECONDS } from '../data/step-rate.ts';

// A slow computer gets no more than this in one frame. After that the game runs slower, and it does not jump ahead.
const MAX_STEPS_PER_FRAME = 5;

export class StepClock {
  private unusedSeconds = 0;

  /** Runs the steps that fit in the frame. Gives how far the time is into the next step, from 0 to 1. */
  advance(frameSeconds: number, runStep: () => void): number {
    this.unusedSeconds = Math.min(this.unusedSeconds + frameSeconds, MAX_STEPS_PER_FRAME * STEP_SECONDS);
    while (this.unusedSeconds >= STEP_SECONDS) {
      runStep();
      this.unusedSeconds -= STEP_SECONDS;
    }
    return this.unusedSeconds / STEP_SECONDS;
  }
}
