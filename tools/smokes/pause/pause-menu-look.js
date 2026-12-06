// The open pause menu looks as approved (#88, rebuilt #233): the roster, the detail panel, the middle column (held
// item, the pockets, the button panel, the run stats) and Run Info. The map canvas (#game) is hidden (the map is random); every run clock is masked (timing).
'use strict';
const { startTestRun, waitUntil, isPauseMenuSettled } = require('../lib/setup.js');
const { compareLook } = require('../lib/looks.js');

const RUN_CLOCK_PATTERN = /^\d+:\d\d$/;

module.exports = {
  look: true, // compared on the home machine only (decision 2026-12-02-213-looks-on-the-home-machine-only)
  async run(page) {
    await startTestRun(page);
    await page.keyboard.press('Escape');
    await waitUntil(page, isPauseMenuSettled);
    await compareLook(page, __filename, {
      style: '#game { visibility: hidden !important; }', // the map behind the menu
      mask: [
        page.locator('.pm-info-clock'),
        page.locator('.hud-timer'),
        page.locator('.pm-stats-value', { hasText: RUN_CLOCK_PATTERN }),
      ],
    });
  },
};
