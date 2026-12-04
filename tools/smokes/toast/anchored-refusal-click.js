// A refusal by a mouse click sits by its button (#209 Part I, the CursorButton path): a click on an unaffordable
// Team Items card's Buy shows "Unable to Afford" as an anchored toast by that card's Buy.
'use strict';
const { expectState } = require('../lib/expect.js');
const { openRefusedCard } = require('../lib/shop.js');
const { readToastByAnchor, closeShownToasts, waitForToastSettled } = require('../lib/toast.js');

module.exports = {
  async run(page) {
    const buyId = await openRefusedCard(page);
    const buyBox = '#scr-gacha [data-cursor-id="' + buyId + '"]';
    await closeShownToasts(page);
    await page.click(buyBox + ' button');
    await waitForToastSettled(page);
    expectState(
      await readToastByAnchor(page, buyBox),
      { text: 'Unable to Afford', anchored: true, byAnchor: true },
      'the toast after a click on the card'
    );
  },
};
