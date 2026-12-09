// The run screen's berry pocket (#90, #218): one well per bought slot (2), in one row, and no names.
'use strict';
const { startInventoryRun, nextFrames } = require('../lib/pause-inventory.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await startInventoryRun(page);
    await nextFrames(page);
    const pocket = await page.evaluate(() => {
      const element = document.querySelector('.hud-pocket.is-berries'),
        wells = element ? [...element.querySelectorAll('.hud-pocket-well')] : [];
      return {
        wells: wells.length,
        rows: new Set(wells.map((well) => Math.round(well.getBoundingClientRect().top))).size,
        text: element ? element.textContent.trim() : null,
      };
    });
    expectState(pocket, { wells: 2, rows: 1, text: '' }, 'the berry pocket on the run screen');
  },
};
