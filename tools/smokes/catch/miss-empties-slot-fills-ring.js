// Catch screen (#136b): Enter on Throw throws the selected ball; on a miss its slot empties, the balls left drop by
// one, and the flee ring waits for the throw to end (empty mid-throw, the miss already counted), then fills to
// misses / allowed.
'use strict';
const { openBulbasaurCatch, readCatchScreen, forceRandom, restoreRandom } = require('../lib/catch.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const SURE_MISS = 0.9999;
const RING_SLACK = 0.01;

module.exports = {
  async run(page) {
    await openBulbasaurCatch(page);
    const before = await readCatchScreen(page);
    await forceRandom(page, SURE_MISS);
    await tapKey(page, 'Enter'); // the cursor opens on Throw
    await restoreRandom(page);
    const midThrow = await readCatchScreen(page);
    await waitUntil(page, () => !G.CatchUI.busy);
    const after = await readCatchScreen(page);
    const thrownSlotEmpty = await page.evaluate(
      (slot) =>
        !document.querySelector('#scr-catch [data-belt="0"][data-slot="' + slot + '"]').classList.contains('is-full'),
      before.selectedSlot
    );
    expectState(
      {
        midThrowMisses: midThrow.misses,
        midThrowRingEmpty: midThrow.ringShare < RING_SLACK,
        misses: after.misses,
        ballsLeft: after.ballsLeft,
        thrownSlotEmpty,
        ringIsShare: Math.abs(after.ringShare - after.misses / after.allowed) < RING_SLACK,
      },
      {
        midThrowMisses: 1,
        midThrowRingEmpty: true,
        misses: 1,
        ballsLeft: before.ballsLeft - 1,
        thrownSlotEmpty: true,
        ringIsShare: true,
      },
      'a missed throw (ring ' + after.ringShare.toFixed(2) + ' at ' + after.misses + '/' + after.allowed + ')'
    );
  },
};
