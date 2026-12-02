// Catch screen (#128 catch.window): a miss's result is a toast, not a line in the panel: "Oh no! It broke free.", in
// the bad-news tone with the red edge.
'use strict';
const { openBulbasaurCatch, forceRandom, restoreRandom, readToastTone } = require('../lib/catch.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const SURE_MISS = 0.9999;

module.exports = {
  async run(page) {
    await openBulbasaurCatch(page);
    await forceRandom(page, SURE_MISS);
    await tapKey(page, 'Enter');
    await restoreRandom(page);
    await waitUntil(page, () => !G.CatchUI.busy);
    const toast = await readToastTone(page);
    const resultLine = await page.evaluate(() => !!document.querySelector('#scr-catch .catch-note'));
    expectState(
      { toast, resultLine },
      { toast: { text: 'Oh no! It broke free.', bad: true, red: true, teal: false }, resultLine: false },
      'after a miss'
    );
  },
};
