// The level-up draft holds the toasts already showing, as the pause menu does (#209, decision
// 2026-12-04-209-no-swipe-pause-holds-toasts): a toast raised as a level is gained is still showing when the cards
// open, is still showing after its whole time has passed with them open, and runs out once a card is picked.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');
const { startTestRun, waitUntil } = require('../lib/setup.js');
const { TOAST_TEST, readToasts, letPageTimePass, waitForNoToasts } = require('../lib/toast.js');

/** Picks cards until the draft closes (a Vitamins card asks for a stat on the same screen). */
async function pickUntilClosed(page) {
  while (await page.evaluate(() => G.UI.isOpen('scr-levelup')))
    await page.evaluate(() => document.querySelector('#scr-levelup [data-cursor-id="card-0"]').click());
}

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await startTestRun(page);
    await page.evaluate((ms) => {
      G.UI.toast('Smoke held by the level-up draft', ms);
      G.Game.grantLevels(1);
    }, TOAST_TEST.madeUpMs);
    await waitUntil(page, () => G.Game.state === 'levelup');
    // the cards open a moment after the level: the toast must still be showing for the hold to have something to hold
    expectState((await readToasts(page)).length, 1, 'toasts shown when the cards opened');
    await letPageTimePass(page, TOAST_TEST.madeUpMs);
    expectState((await readToasts(page)).length, 1, 'toasts shown with the cards open past the toast time');
    await pickUntilClosed(page);
    await waitForNoToasts(page, 'the held toast to run out after a card was picked');
  },
};
