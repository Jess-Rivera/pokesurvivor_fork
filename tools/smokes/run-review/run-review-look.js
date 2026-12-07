// Run Review looks as approved (#236 D3 and D6, the mockups/pause Run Review tab): the #233 read-only menu with the
// Morale panel under the run stats, here for a lead whose copy has made-up friendship and fatigue. The map canvas
// (#game) is hidden (the map is random); every run clock is masked (timing).
'use strict';
const { MENU, openMenuRun } = require('../lib/pause-menu.js');
const { endRunByQuit, giveMoraleCopies, openRunReview } = require('../lib/end-run.js');
const { compareLook } = require('../lib/looks.js');

const RUN_CLOCK_PATTERN = /^\d+:\d\d$/;

module.exports = {
  look: true, // compared on the home machine only (decision 2026-12-02-213-looks-on-the-home-machine-only)
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await giveMoraleCopies(page);
    await endRunByQuit(page);
    await openRunReview(page);
    await page.mouse.move(MENU.restPoint.x, MENU.restPoint.y); // no hover on a button or a tooltip anchor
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
