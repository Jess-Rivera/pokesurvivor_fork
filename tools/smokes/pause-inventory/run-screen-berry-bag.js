// The run screen's berry bag (#90): the tight item grid with 20 px gaps, only the bought slots (2), and no names.
'use strict';
const { startInventoryRun, nextFrames } = require('../lib/pause-inventory.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await startInventoryRun(page);
    await nextFrames(page);
    const bag = await page.evaluate(() => {
      const grid = document.querySelector('.hud-berry-bag .hud-item-grid');
      return {
        gap: grid && getComputedStyle(grid).rowGap,
        slots: grid ? grid.querySelectorAll('.hud-grid-slot').length : 0,
        names: document.querySelectorAll('.hud-berry-name').length,
      };
    });
    expectState(bag, { gap: '20px', slots: 2, names: 0 }, 'the berry bag on the run screen');
  },
};
