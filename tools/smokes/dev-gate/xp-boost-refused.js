// Without ?dev the XP boost switch (#125, G.Debug.xpBoost) refuses, and the boost stays off.
'use strict';
const { startTestRun } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  devTools: false,
  async run(page) {
    await startTestRun(page);
    const boost = await page.evaluate(() => ({
      switchReturns: G.Debug.xpBoost(true),
      enabled: G.Spawner.xpBoostEnabled,
      multiplier: G.Spawner.xpBoost(),
    }));
    expectState(boost, { switchReturns: false, enabled: false, multiplier: 1 }, 'xpBoost(true) without ?dev');
  },
};
