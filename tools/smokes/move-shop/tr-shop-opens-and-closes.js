// TR Shop (code id 'mart', #228): it opens over the run. A pick on a TR, then on a Pokemon that can learn it, buys at
// once into a free slot with no dialog. Leave closes the shop and the run plays on.
'use strict';
const { openMoveShop, readSlots, leaveShop } = require('../lib/move-shop.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const OFFERS = 4;

/** Picks each TR in turn, then the Pokemon, until one buys; rerolls once if none does. Notes any dialog. */
const buyLearnableTr = (page) =>
  page.evaluate((offerCount) => {
    const slotCount = () => G.Game.player.slots.length,
      before = slotCount();
    let dialog = false;
    for (let round = 0; round < 2; round++) {
      for (let offer = 0; offer < offerCount && slotCount() === before; offer++) {
        G.ShopUI.pickOffer(offer);
        G.ShopUI.pickMember(0);
        dialog = dialog || G.ShopUI.asking || G.UI.isOpen('scr-ask');
        if (G.ShopUI.asking) return { bought: false, dialog };
      }
      if (slotCount() !== before) return { bought: true, dialog };
      G.ShopUI.reroll();
    }
    return { bought: false, dialog };
  }, OFFERS);

module.exports = {
  async run(page) {
    await openMoveShop(page, 'mart');
    const before = await readSlots(page);
    expectState(await buyLearnableTr(page), { bought: true, dialog: false }, 'a TR the Pokemon can learn buys at once');
    const after = await readSlots(page);
    expectState(after.split(',').length, before.split(',').length + 1, 'the move slots after one TR');
    await leaveShop(page);
    await waitUntil(page, () => G.Game.state === 'playing');
  },
};
