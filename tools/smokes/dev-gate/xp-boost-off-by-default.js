// The opening XP boost is off by default (#125, decision 2026-11-15-125-opening-xp-boost-off-by-default): early in a
// run, before the boost window ends, a wild kill's XP multiplier is 1.
'use strict';
const { startTestRun } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await startTestRun(page);
    const boost = await page.evaluate(() => ({
      enabled: G.Spawner.xpBoostEnabled,
      multiplier: G.Spawner.xpBoost(),
      insideWindow: G.Game.st.time < G.Stats.XP_BOOST_END,
    }));
    expectState(boost, { enabled: false, multiplier: 1, insideWindow: true }, 'early in a run');
  },
};
