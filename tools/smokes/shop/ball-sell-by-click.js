// Main Menu Shop, Pokeballs (#137c): a ball picked up by a click, then a click on Sell, is sold: its slot empties, the
// coins rise by its sell share, and no other slot changes.
'use strict';
const { openSaleBelt, readSale, readSellShares, saleAfter, slotCentre, centreOf } = require('../lib/shop-balls.js');
const { SHOP } = require('../lib/shop.js');
const { waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const SOLD_SLOT = 1;

module.exports = {
  async run(page) {
    await openSaleBelt(page);
    const shares = await readSellShares(page);
    const ballPoint = await slotCentre(page, SOLD_SLOT);
    await page.mouse.click(ballPoint.x, ballPoint.y);
    await waitFrames(page, SHOP.settleFrames);
    const sellPoint = await centreOf(page, '#shop-balls .shop-sell');
    await page.mouse.click(sellPoint.x, sellPoint.y);
    await waitFrames(page, SHOP.settleFrames);
    expectState(await readSale(page), saleAfter(SOLD_SLOT, shares), 'after selling slot ' + SOLD_SLOT + ' by clicks');
  },
};
