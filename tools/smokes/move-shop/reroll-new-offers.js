// Move Trainer (step 4c): each Reroll gives new offers, and once the building's rerolls are spent the button greys.
'use strict';
const { openMoveShop, readOffers } = require('../lib/move-shop.js');
const { expectState } = require('../lib/expect.js');

const REROLL_LIMIT = 10; // more than any building holds

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer');
    let view = await readOffers(page);
    const rerolls = [];
    for (let press = 0; press < REROLL_LIMIT && !view.rerollGreyed; press++) {
      const before = view.offers;
      await page.click('#mshop-reroll');
      view = await readOffers(page);
      rerolls.push(view.offers !== before);
    }
    expectState(
      { rerolled: rerolls.length > 0, everyRerollChanged: rerolls.every(Boolean), greyed: view.rerollGreyed },
      { rerolled: true, everyRerollChanged: true, greyed: true },
      'the offers over ' + rerolls.length + ' rerolls'
    );
  },
};
