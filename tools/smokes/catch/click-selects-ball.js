// Catch screen (#136b): a click on another ball selects it and keeps the same slot element (a real double click needs
// the same element under both clicks).
'use strict';
const { openBulbasaurCatch } = require('../lib/catch.js');
const { waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openBulbasaurCatch(page);
    const slot = await page.$('#scr-catch [data-belt="0"].is-full:not(.is-selected)');
    await slot.click();
    await waitFrames(page, 2);
    const after = await slot.evaluate((element) => ({
      sameElement: element.isConnected,
      selected: element.classList.contains('is-selected'),
    }));
    expectState(after, { sameElement: true, selected: true }, 'the clicked ball');
  },
};
