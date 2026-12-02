// Move Trainer (step 4b): picking an offer opens the confirm dialog and buys nothing yet; Cancel closes it and the
// player's moves are as they were.
'use strict';
const { openMoveShop, readSlots, answerAsk } = require('../lib/move-shop.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer');
    const before = await readSlots(page);
    await page.evaluate(() => G.ShopUI.pickOffer(0));
    await waitUntil(page, () => G.UI.isOpen('scr-ask'));
    const asking = { asking: await page.evaluate(() => G.ShopUI.asking), slots: await readSlots(page) };
    expectState(asking, { asking: true, slots: before }, 'a pick, before an answer');
    await answerAsk(page, false);
    expectState(await readSlots(page), before, 'the moves after Cancel');
  },
};
