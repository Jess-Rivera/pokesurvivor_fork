// Catch screen (#136b, #128 catch.window): a double click on a ball throws it; a catch shows the news toast with the
// teal edge, closes the screen, and the run plays on with the catch held (not yet in the Pokebox) and one ball less.
'use strict';
const {
  openBulbasaurCatch,
  readCatchScreen,
  forceRandom,
  restoreRandom,
  readToastTone,
  rescuedInBox,
} = require('../lib/catch.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const SURE_CATCH = 0;

module.exports = {
  async run(page) {
    await openBulbasaurCatch(page);
    const before = { ...(await readCatchScreen(page)), boxed: await rescuedInBox(page) };
    await forceRandom(page, SURE_CATCH);
    await page.dblclick('#scr-catch [data-belt="0"].is-full:not(.is-selected)');
    await restoreRandom(page);
    await waitUntil(page, () => !G.UI.isOpen('scr-catch'));
    const toast = await readToastTone(page);
    const after = await readCatchScreen(page);
    expectState(
      {
        caughtToast: !!toast && /was caught!/.test(toast.text),
        bad: toast && toast.bad,
        teal: toast && toast.teal,
        state: after.state,
        held: after.held,
        ballsLeft: after.ballsLeft,
        boxed: await rescuedInBox(page),
      },
      {
        caughtToast: true,
        bad: false,
        teal: true,
        state: 'playing',
        held: 1,
        ballsLeft: before.ballsLeft - 1,
        boxed: before.boxed,
      },
      'after the double click (' + (toast && toast.text) + ')'
    );
  },
};
