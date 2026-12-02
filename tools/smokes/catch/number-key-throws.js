// Catch screen (#136b, #137): number key 2 throws the ball in belt 1 slot 2, and that slot is empty in the save.
'use strict';
const { openBulbasaurCatch, pokeBelt, forceRandom, restoreRandom } = require('../lib/catch.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openBulbasaurCatch(page, { belt: pokeBelt(12, 8) });
    const ballsBefore = await page.evaluate(() => G.Catch.total());
    await forceRandom(page, 0);
    await tapKey(page, 'Digit2');
    await restoreRandom(page);
    await waitUntil(page, () => G.Game.state === 'playing' && G.Catch.held.length === 1);
    const after = await page.evaluate(() => ({ ballsLeft: G.Catch.total(), slots: G.DB.save.belt.slots }));
    const expectedSlots = pokeBelt(12, 8).slots;
    expectedSlots[1] = null;
    expectState(after, { ballsLeft: ballsBefore - 1, slots: expectedSlots }, 'the belt after key 2');
  },
};
