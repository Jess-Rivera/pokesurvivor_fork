// Move Trainer (step 4b, 4c): while the confirm dialog is open, another offer pick, a member pick and a reroll all do
// nothing: the offers and the moves stay as they were and the Reroll button stays live.
'use strict';
const { openMoveShop, readSlots, readOffers, answerAsk } = require('../lib/move-shop.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer');
    const before = { slots: await readSlots(page), ...(await readOffers(page)) };
    await page.evaluate(() => G.ShopUI.pickOffer(0));
    await waitUntil(page, () => G.ShopUI.asking);
    await page.evaluate(() => {
      G.ShopUI.pickOffer(1);
      G.ShopUI.pickMember(0);
      G.ShopUI.reroll();
    });
    const under = { slots: await readSlots(page), ...(await readOffers(page)) };
    expectState(under, { ...before, rerollGreyed: false }, 'the shop after picks and a reroll under the dialog');
    await answerAsk(page, false);
  },
};
