// Main Menu Shop, Pokeballs (#137c): a ball picked up by keys and taken to Sell is sold: its slot empties, the coins
// rise by its sell share, and no other slot changes.
'use strict';
const { openSaleBelt, readSale, readSellShares, saleAfter } = require('../lib/shop-balls.js');
const { cursorTo } = require('../lib/shop.js');
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const SOLD_SLOT = 0;

module.exports = {
  async run(page) {
    await openSaleBelt(page);
    const shares = await readSellShares(page);
    await cursorTo(page, 'slot-' + SOLD_SLOT);
    await tapKey(page, 'Enter');
    await cursorTo(page, 'sell');
    await tapKey(page, 'Enter');
    expectState(await readSale(page), saleAfter(SOLD_SLOT, shares), 'after selling slot ' + SOLD_SLOT + ' by keys');
  },
};
