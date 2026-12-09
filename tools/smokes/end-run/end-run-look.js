// The End Run screen looks as approved (#236 D1, mockups/end-run): after a quit and the whole intro, the title
// centered top to bottom and the two Neutral library buttons under it, no focus. The dim is full black, so the map
// does not show.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { quitToEndRun, waitEndRunSettled } = require('../lib/end-run.js');
const { compareLook } = require('../lib/looks.js');

module.exports = {
  look: true, // compared on the home machine only (decision 2026-12-02-213-looks-on-the-home-machine-only)
  viewport: MENU.viewport,
  async run(page) {
    await quitToEndRun(page);
    await waitEndRunSettled(page);
    await page.mouse.move(MENU.restPoint.x, MENU.restPoint.y); // no hover on a button
    await compareLook(page, __filename);
  },
};
