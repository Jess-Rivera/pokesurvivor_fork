// Raised stats (#78): three stat changes draw the Attack, Defense and Speed streaks evenly round a 3 art-pixel circle
// on the body centre, and stages a Pokemon already had play no ring.
'use strict';
const { setUpStatusScene, recordFrames, entityOf, placedAt } = require('../lib/status-fx.js');
const { expectState } = require('../lib/expect.js');

const STAT_SPREAD = 3; // art pixels from the body centre when several stat changes play
const RING = /stat-up-ring/;

/** The art-pixel offset of the index-th of three streaks round the circle, starting straight up. */
function circleOffset(index) {
  const angle = -Math.PI / 2 + (2 * Math.PI * index) / 3;
  return [STAT_SPREAD * Math.cos(angle), STAT_SPREAD * Math.sin(angle)];
}

module.exports = {
  async run(page) {
    await setUpStatusScene(page);
    const calls = await recordFrames(page, 18);
    const stats = await entityOf(page, 'stats');
    const streaks = {};
    ['atk', 'def', 'spe'].forEach((stat, index) => {
      streaks[stat] = placedAt(calls, 'stats/stat-up-' + stat, stats, circleOffset(index));
    });
    const ringDrawn = calls.some((call) => call.source && RING.test(call.source));
    expectState(
      { streaks, ringDrawn },
      { streaks: { atk: true, def: true, spe: true }, ringDrawn: false },
      'the stat streaks'
    );
  },
};
