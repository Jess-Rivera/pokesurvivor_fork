// Move Trainer: Buy on an offer puts that move in a new slot and leaves the active slot where it was.
'use strict';
const { openMoveShop, readOffers, buyOffer } = require('../lib/move-shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer');
    const offered = (await readOffers(page)).offers.split('|')[0];
    await buyOffer(page, 0);
    const after = await page.evaluate(() => ({
      slots: G.Game.player.slots.map((group) => group.map((move) => G.MoveInfo.name(move.id)).join('+')),
      active: G.Game.player.active,
    }));
    const held = await page.evaluate(() => G.MoveInfo.name('tackle'));
    expectState(after, { slots: [held, offered], active: 0 }, 'the moves after one buy');
  },
};
