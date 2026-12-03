// TR Shop (code id 'mart'): it opens over the run; a TR the Pokemon can learn asks first and, bought, takes a new
// slot; Leave closes the shop and the run plays on.
'use strict';
const { openMoveShop, readSlots, answerAsk } = require('../lib/move-shop.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const OFFERS = 4;

/** Picks each TR in turn for the Pokemon until one it can learn opens the confirm; rerolls once if none does. */
const pickLearnableTr = (page) =>
  page.evaluate((offerCount) => {
    for (let round = 0; round < 2; round++) {
      for (let offer = 0; offer < offerCount && !G.ShopUI.asking; offer++) {
        G.ShopUI.pickOffer(offer);
        G.ShopUI.pickMember(0);
      }
      if (G.ShopUI.asking) return true;
      G.ShopUI.reroll();
    }
    return false;
  }, OFFERS);

module.exports = {
  async run(page) {
    await openMoveShop(page, 'mart');
    const before = await readSlots(page);
    expectState(await pickLearnableTr(page), true, 'a TR the Pokemon can learn asks first');
    await answerAsk(page, true);
    const after = await readSlots(page);
    expectState(after.split(',').length, before.split(',').length + 1, 'the move slots after one TR');
    await page.click('#mshop-leave');
    await waitUntil(page, () => !G.UI.isOpen('scr-shop') && G.Game.state === 'playing');
  },
};
