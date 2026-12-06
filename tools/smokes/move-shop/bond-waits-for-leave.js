// Move Trainer: a held bond that a purchase made usable stays back while the shop is open, and the bond screen
// opens right after Leave.
'use strict';
const { openMoveShop, buyOffer, leaveShop } = require('../lib/move-shop.js');
const { waitUntil, waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const HELD_BONDS = 1;
const FRAMES_WITH_SHOP_OPEN = 10;

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer', { bonds: HELD_BONDS });
    await buyOffer(page, 0);
    await waitFrames(page, FRAMES_WITH_SHOP_OPEN);
    expectState(await page.evaluate(() => G.UI.isOpen('scr-bond')), false, 'the bond screen with the shop open');
    await leaveShop(page);
    await waitUntil(page, () => G.UI.isOpen('scr-bond'));
  },
};
