// Move Trainer (step 4c, #228): each Reroll gives new offers, and once the building's rerolls are spent Reroll refuses.
'use strict';
const { openMoveShop, readOffers } = require('../lib/move-shop.js');
const { expectState } = require('../lib/expect.js');

const REROLL_LIMIT = 10; // more than any building holds

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer');
    let view = await readOffers(page);
    const rerolls = [];
    for (let press = 0; press < REROLL_LIMIT && !view.rerollRefused; press++) {
      const before = view.offers;
      await page.click('#scr-shop [data-cursor-id="reroll"]');
      view = await readOffers(page);
      rerolls.push(view.offers !== before);
    }
    expectState(
      { rerolled: rerolls.length > 0, everyRerollChanged: rerolls.every(Boolean), refused: view.rerollRefused },
      { rerolled: true, everyRerollChanged: true, refused: true },
      'the offers over ' + rerolls.length + ' rerolls'
    );
  },
};
