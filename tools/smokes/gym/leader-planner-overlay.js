// The ?dev leader planner overlay (#51, LEADER-AI OVERLAY) in Misty's fight, hitbox overlay on: the status line names
// the plan's goal, the plan lines show one line per plan step, and there is one window bar per move of yours she has
// seen (Water Gun, from the first cast).
'use strict';
const { waitUntil } = require('../lib/setup.js');
const { openGym, enterArena } = require('../lib/gym.js');
const { expectState } = require('../lib/expect.js');

const PLAN_STEP_LINE = /^[> ] \d+ /; // "> 1 use 3 ..." marks the current step, "  2 dash 1 ..." the others

module.exports = {
  async run(page) {
    await openGym(page, 2, { leader: 'Misty', badge: 'Cascade Badge' });
    await enterArena(page, 70);
    await page.evaluate(() => G.Debug.hitbox(true));
    await waitUntil(page, () => {
      const you = G.Game.roster[G.Game.activeIndex];
      return !!G.GymArena.leaderAI.plan && G.GymArena.leaderInfo.reveals(you).moves.length > 0;
    });
    const read = await page.evaluate(() => {
      const ai = G.GymArena.leaderAI;
      const you = G.Game.roster[G.Game.activeIndex];
      return {
        overlayOn: G.MoveRender.overlay,
        goal: ai.plan.goal,
        stepCount: ai.plan.steps.length,
        status: ai.status(),
        lines: ai.overlayLines(),
        barMoves: ai.windowBars().map((bar) => bar.id),
        revealedMoves: G.GymArena.leaderInfo.reveals(you).moves,
      };
    });
    expectState(
      {
        overlayOn: read.overlayOn,
        statusNamesGoal: read.status.includes('goal ' + read.goal + ' (value'),
        stepLines: read.lines.filter((line) => PLAN_STEP_LINE.test(line)).length,
        barMoves: [...read.barMoves].sort(),
      },
      { overlayOn: true, statusNamesGoal: true, stepLines: read.stepCount, barMoves: [...read.revealedMoves].sort() },
      'the overlay readout (status: ' + read.status + ')'
    );
  },
};
