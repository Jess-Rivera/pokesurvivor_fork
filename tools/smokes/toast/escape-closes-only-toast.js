// In a run, a click on a toast gives it focus; Escape then closes only the toast: the pause menu does not open (#209,
// decision 2026-12-04-209-toast-box-english-only-no-f6, amended: focus by a click only, Escape caught before the
// game's keys).
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');
const { startTestRun, tapKey, waitFrames } = require('../lib/setup.js');
const { readToasts, waitForToastSettled } = require('../lib/toast.js');

const FRAMES_FOR_A_PAUSE = 10; // the pause menu starts opening on the frame after the key

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await startTestRun(page);
    await page.evaluate(() => G.UI.toast('Smoke escape', 0));
    await waitForToastSettled(page);
    await page.click('[data-toast-stack] .toast .toast-description');
    await tapKey(page, 'Escape');
    await waitFrames(page, FRAMES_FOR_A_PAUSE);
    expectState(
      {
        toasts: (await readToasts(page)).length,
        ...(await page.evaluate(() => ({ state: G.Game.state, pauseMenuOpen: G.PauseMenu.isOpen() }))),
      },
      { toasts: 0, state: 'playing', pauseMenuOpen: false },
      'after Escape on the clicked toast'
    );
  },
};
