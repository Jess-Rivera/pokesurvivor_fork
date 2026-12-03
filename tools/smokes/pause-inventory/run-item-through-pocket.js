// Run items through the pocket (#90 feel test, Jess 2026-11-12): click, then click moves the Amulet Coin into the
// pocket and its effect ends for every member (PokeCoins x1.5 back to x1); it never goes into the berry bag; dragged
// back to a run slot it is carried again with its effect back on exactly.
'use strict';
const { SLOT, openInventory, dragTo, clickOn, readInventory, coinsAre } = require('../lib/pause-inventory.js');
const { expectState } = require('../lib/expect.js');

const AMULET_COIN = 1.5;

module.exports = {
  async run(page) {
    const plain = await openInventory(page);
    const readStores = async () => {
      const now = await readInventory(page);
      return {
        runItems: now.runItems,
        berries: now.berries,
        pocket: now.pocket,
        coinsOn: coinsAre(now.coinMuls, plain.coinMul, AMULET_COIN),
        coinsPlain: coinsAre(now.coinMuls, plain.coinMul, 1),
      };
    };
    const carried = { runItems: 'amuletcoin', berries: 'cheri', pocket: [null, null, null, null] };
    expectState(await readStores(), { ...carried, coinsOn: true, coinsPlain: false }, 'at the start');

    await clickOn(page, SLOT.runItem(1));
    await clickOn(page, SLOT.pocket(4));
    const pocketed = { runItems: '', berries: 'cheri', pocket: [null, null, null, 'amuletcoin'] };
    expectState(await readStores(), { ...pocketed, coinsOn: false, coinsPlain: true }, 'clicked into the pocket');

    await dragTo(page, SLOT.pocket(4), SLOT.berry(2));
    expectState(await readStores(), { ...pocketed, coinsOn: false, coinsPlain: true }, 'dropped on a berry slot');

    await dragTo(page, SLOT.pocket(4), SLOT.runItem(2));
    expectState(await readStores(), { ...carried, coinsOn: true, coinsPlain: false }, 'dragged back to a run slot');
  },
};
