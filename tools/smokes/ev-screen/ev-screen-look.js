// The EV screen looks as approved (#236 D2, mockups/ev-screen, Columns and the Bar look): the label panel and one
// panel per team slot (its face, its "N / 510" and bar, its six cells; an empty slot's face is empty), Learn and Go
// Home under them. The map canvas (#game) is hidden (the map is random).
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { openEvScreen } = require('../lib/ev-screen.js');
const { compareLook } = require('../lib/looks.js');

module.exports = {
  look: true, // compared on the home machine only (decision 2026-12-02-213-looks-on-the-home-machine-only)
  viewport: MENU.viewport,
  async run(page) {
    await openEvScreen(page);
    await page.mouse.move(MENU.restPoint.x, MENU.restPoint.y); // no hover on a cell or a button
    await compareLook(page, __filename, { style: '#game { visibility: hidden !important; }' });
  },
};
