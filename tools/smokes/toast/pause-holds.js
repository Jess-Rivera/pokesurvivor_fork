// Any stop of the run holds the toasts already showing (#209, decision 2026-12-04-209-no-swipe-pause-holds-toasts): a
// toast showing when the pause menu opens is still showing after its whole time has passed with the menu open, and
// runs out once the run resumes.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');
const { startTestRun, openPauseMenu, tapKey, waitUntil } = require('../lib/setup.js');
const { TOAST_TEST, readToasts, letPageTimePass, waitForNoToasts } = require('../lib/toast.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await startTestRun(page);
    await page.evaluate((ms) => G.UI.toast('Smoke held by the pause menu', ms), TOAST_TEST.madeUpMs);
    await openPauseMenu(page);
    await letPageTimePass(page, TOAST_TEST.madeUpMs);
    expectState((await readToasts(page)).length, 1, 'toasts shown with the pause menu open past the toast time');
    await tapKey(page, 'Escape');
    await waitUntil(page, () => G.Game.state === 'playing');
    await waitForNoToasts(page, 'the held toast to run out after the run resumed');
  },
};
