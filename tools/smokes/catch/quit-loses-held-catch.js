// Catch (#136): a held catch is only kept when the run ends by a team fall; a quit loses it (nothing reaches the
// Pokebox).
'use strict';
const { openBulbasaurCatch, forceRandom, restoreRandom, rescuedInBox } = require('../lib/catch.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openBulbasaurCatch(page);
    const boxedBefore = await rescuedInBox(page);
    await forceRandom(page, 0);
    await tapKey(page, 'Enter');
    await restoreRandom(page);
    await waitUntil(page, () => G.Catch.held.length === 1 && G.Game.state === 'playing');
    await page.evaluate(() => G.Game.quit());
    await waitUntil(page, () => G.Game.state === 'over');
    expectState(await rescuedInBox(page), boxedBefore, 'rescue copies in the Pokebox after a quit');
  },
};
