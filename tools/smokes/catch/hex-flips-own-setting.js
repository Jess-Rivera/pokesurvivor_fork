// Catch screen (#173): the Hex toggle on a side panel flips only this screen's setting (catchHex), never the Keep or
// Sell screen's (keepSellHex).
'use strict';
const { openEeveeCatch, waitForCatchView, pinFirstFace } = require('../lib/catch.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openEeveeCatch(page);
    await pinFirstFace(page);
    await page.click('#scr-catch .catch-side .toggle-power');
    const view = await waitForCatchView(page, (now) => now.hex === true, 'catchHex on');
    expectState({ hex: view.hex, otherHex: view.otherHex }, { hex: true, otherHex: false }, 'the Hex settings');
  },
};
