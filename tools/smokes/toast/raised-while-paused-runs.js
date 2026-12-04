// A toast raised during a stop of the run is not held (#209, decision 2026-12-04-209-no-swipe-pause-holds-toasts): one
// raised with the pause menu open runs out while the menu is still open.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');
const { startTestRun, openPauseMenu } = require('../lib/setup.js');
const { TOAST_TEST, readToasts, waitForNoToasts } = require('../lib/toast.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await startTestRun(page);
    await openPauseMenu(page);
    await page.evaluate((ms) => G.UI.toast('Smoke raised while paused', ms), TOAST_TEST.madeUpMs);
    expectState((await readToasts(page)).length, 1, 'toasts shown just after the raise');
    await waitForNoToasts(page, 'the toast raised while paused to run out');
    expectState(await page.evaluate(() => G.Game.state), 'paused', 'the game state when it ran out');
  },
};
