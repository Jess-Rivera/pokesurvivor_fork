// Move Trainer (#228, decision 2026-12-06-228-shop-steps-and-learn-status): a pick on an offer into a free slot buys at
// once. No dialog opens, and the move takes a new slot. (The name stays from the old ask-first flow.)
'use strict';
const { openMoveShop, readSlots } = require('../lib/move-shop.js');
const { waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const FRAMES_AFTER_PICK = 3;

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer');
    const slotsBefore = (await readSlots(page)).split(',').length;
    await page.evaluate(() => G.ShopUI.pickOffer(0));
    await waitFrames(page, FRAMES_AFTER_PICK);
    const after = {
      dialog: await page.evaluate(() => G.UI.isOpen('scr-ask') || G.ShopUI.asking),
      slotCount: (await readSlots(page)).split(',').length,
    };
    expectState(after, { dialog: false, slotCount: slotsBefore + 1 }, 'a pick into a free slot');
  },
};
