// The swap lock (entity model slice 2) counts down in game time: a fifth of G.Team.SWAP_LOCK into the lock, what is
// left is the rule less exactly the game time that passed, and a swap during it is refused. Waits on the game clock,
// never on wall time (#213, the retune test).
'use strict';
const { startTeamRun } = require('../lib/team.js');
const { expectState } = require('../lib/expect.js');

const LOCK = Object.freeze({ waitShare: 0.2, floatSlack: 1e-6, frameLimit: 600 });

module.exports = {
  async run(page) {
    await startTeamRun(page);
    const reading = await page.evaluate(async (lock) => {
      const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
      G.Game.swap(1);
      const swappedAt = G.Game.st.time,
        rule = G.Team.SWAP_LOCK;
      for (let frame = 0; frame < lock.frameLimit && G.Game.st.time - swappedAt < rule * lock.waitShare; frame++)
        await nextFrame();
      const passed = G.Game.st.time - swappedAt,
        left = G.Game.swapCooldown;
      return { rule, passed, left, refused: G.Game.swap(2) === false, index: G.Game.activeIndex };
    }, LOCK);
    expectState(
      {
        waited: reading.passed >= reading.rule * LOCK.waitShare,
        leftIsRuleLessTime: Math.abs(reading.left - (reading.rule - reading.passed)) <= LOCK.floatSlack,
        refused: reading.refused,
        index: reading.index,
      },
      { waited: true, leftIsRuleLessTime: true, refused: true, index: 1 },
      'the lock ' + reading.passed + ' s of game time after a swap (' + reading.left + ' of ' + reading.rule + ' left)'
    );
  },
};
