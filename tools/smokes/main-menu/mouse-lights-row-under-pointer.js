// Main Menu (#206, decision 2026-11-17-no-selection-cursor-with-the-mouse): with the mouse only the row under the
// pointer is lit, and none once the pointer leaves the rows.
'use strict';
const { openMainMenu, readMenuRow } = require('../lib/main-menu.js');
const { waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const AWAY = { x: 5, y: 5 };
const MOUSE_STEPS = 6;

module.exports = {
  async run(page) {
    await openMainMenu(page);
    const teamRow = await page.evaluate(() => {
      const rect = document.querySelector('#scr-menu [data-go="team"]').getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    });
    await page.mouse.move(AWAY.x, AWAY.y);
    await page.mouse.move(teamRow.x, teamRow.y, { steps: MOUSE_STEPS });
    await waitFrames(page, 2);
    const onRow = await readMenuRow(page);
    await page.mouse.move(AWAY.x, AWAY.y, { steps: MOUSE_STEPS });
    await waitFrames(page, 2);
    expectState({ onRow, offRows: await readMenuRow(page) }, { onRow: 'team', offRows: null }, 'the lit row');
  },
};
