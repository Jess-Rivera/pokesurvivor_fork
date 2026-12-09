// Move Trainer: a purchase that lets a Pokemon use a held bond shows the "can Bond" toast (#222), one that changes
// nothing shows none, and the bond screen opens neither with the shop open nor after Leave.
'use strict';
const { openMoveShop, buyOffer, leaveShop } = require('../lib/move-shop.js');
const { waitFrames } = require('../lib/setup.js');
const { readToasts, closeShownToasts, waitForNoToasts } = require('../lib/toast.js');
const { expectState } = require('../lib/expect.js');

const HELD_BONDS = 1;
const FRAMES_TO_STAY_SHUT = 10;

const canBondToasts = async (page) =>
  (await readToasts(page)).map((toast) => toast.text).filter((text) => text.includes('can Bond'));

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer', { bonds: HELD_BONDS });
    const name = await page.evaluate(() => G.Game.player.mon.name);
    await buyOffer(page, 0);
    expectState(await canBondToasts(page), [name + ' can Bond its moves!'], 'the purchase of a second loose move');
    await closeShownToasts(page);
    await waitForNoToasts(page, 'the toasts to close');
    await buyOffer(page, 0);
    expectState(await canBondToasts(page), [], 'the purchase of a third loose move');
    await waitFrames(page, FRAMES_TO_STAY_SHUT);
    expectState(await page.evaluate(() => G.UI.isOpen('scr-bond')), false, 'the bond screen with the shop open');
    await leaveShop(page);
    await waitFrames(page, FRAMES_TO_STAY_SHUT);
    expectState(await page.evaluate(() => G.UI.isOpen('scr-bond')), false, 'the bond screen after Leave');
  },
};
