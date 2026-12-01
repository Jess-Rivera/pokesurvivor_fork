// Destroy (#90): with a berry, a held item and a run item sharing the pocket, Resume asks and Destroy empties the
// pocket, all three are gone (the Amulet Coin's effect off for every member), and the game resumes.
'use strict';
const { SLOT, openInventory, dragTo, readInventory, coinsAre, isPocketAsking } = require('../lib/pause-inventory.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const plain = await openInventory(page);
    await dragTo(page, SLOT.berry(1), SLOT.pocket(1));
    await dragTo(page, SLOT.held, SLOT.pocket(2));
    await dragTo(page, SLOT.runItem(1), SLOT.pocket(4));
    expectState((await readInventory(page)).pocket, ['cheri', 'choiceband', null, 'amuletcoin'], 'the shared pocket');

    await page.click('.pm-button[data-action="resume"]');
    await waitUntil(page, isPocketAsking);
    await page.click('[data-action="pocket-destroy"]');
    await waitUntil(page, () => !G.PauseMenu.isOpen());
    const now = await readInventory(page);
    expectState(
      {
        pocket: now.pocket,
        berries: now.berries,
        leadItem: now.leadItem,
        runItems: now.runItems,
        coinsPlain: coinsAre(now.coinMuls, plain.coinMul, 1),
        game: now.game,
      },
      {
        pocket: [null, null, null, null],
        berries: '',
        leadItem: null,
        runItems: '',
        coinsPlain: true,
        game: 'playing',
      },
      'after Destroy'
    );
  },
};
