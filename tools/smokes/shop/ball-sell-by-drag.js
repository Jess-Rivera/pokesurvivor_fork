// Main Menu Shop, Pokeballs (#137c): a ball dragged onto Sell is sold: its slot empties, the coins rise by its sell
// share, and no other slot changes.
'use strict';
const {
  openSaleBelt,
  readSale,
  readSellShares,
  saleAfter,
  slotCentre,
  centreOf,
  dragBetween,
} = require('../lib/shop-balls.js');
const { SHOP } = require('../lib/shop.js');
const { waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const SOLD_SLOT = 2;

module.exports = {
  async run(page) {
    await openSaleBelt(page);
    const shares = await readSellShares(page);
    await dragBetween(page, await slotCentre(page, SOLD_SLOT), await centreOf(page, '#shop-balls .shop-sell'));
    await waitFrames(page, SHOP.settleFrames);
    expectState(await readSale(page), saleAfter(SOLD_SLOT, shares), 'after dragging slot ' + SOLD_SLOT + ' onto Sell');
  },
};
