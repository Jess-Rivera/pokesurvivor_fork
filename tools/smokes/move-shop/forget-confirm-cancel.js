// Move Trainer (step 4b H2): Cancel on the forget step's confirm goes back to the forget list and changes nothing.
'use strict';
const {
  openMoveShop,
  readSlots,
  answerAsk,
  fillSlots,
  openForgetStep,
  pickSlotToForget,
} = require('../lib/move-shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer');
    await fillSlots(page, await page.evaluate(() => G.Game.player.maxMoves));
    const full = await readSlots(page);
    await openForgetStep(page);
    await pickSlotToForget(page);
    await answerAsk(page, false);
    const after = { forgetting: await page.evaluate(() => G.ShopUI.forgetting), slots: await readSlots(page) };
    expectState(after, { forgetting: true, slots: full }, 'after Cancel on the forget confirm');
  },
};
