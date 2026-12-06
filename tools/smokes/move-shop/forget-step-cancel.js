// Move Trainer: with every move slot full a purchase opens the forget popup; Cancel there buys nothing.
'use strict';
const { openMoveShop, readSlots, fillSlots, openForgetStep } = require('../lib/move-shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer');
    await fillSlots(page, await page.evaluate(() => G.Game.player.maxMoves));
    const full = await readSlots(page);
    await openForgetStep(page);
    await page.click('#scr-shop [data-cursor-id="forget-cancel"]');
    const after = { forgetting: await page.evaluate(() => G.ShopUI.forgetting), slots: await readSlots(page) };
    expectState(after, { forgetting: false, slots: full }, 'the moves after Cancel on the forget step');
  },
};
