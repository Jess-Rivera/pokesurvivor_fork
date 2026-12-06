// Destroy Items (#90, G.UI.ask since #233): with a berry, a held item and a team item sharing the Trash pocket, Resume
// asks and Destroy Items empties it, all three are gone (the Amulet Coin's effect off for every member), and the game
// resumes.
'use strict';
const { SLOT, openInventory, dragTo, readInventory, coinsAre, isPocketAsking } = require('../lib/pause-inventory.js');
const { waitUntil } = require('../lib/setup.js');
const { menuButton } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const plain = await openInventory(page);
    await dragTo(page, SLOT.berry(1), SLOT.pocket(1));
    await dragTo(page, SLOT.held, SLOT.pocket(2));
    await dragTo(page, SLOT.runItem(1), SLOT.pocket(4));
    expectState((await readInventory(page)).pocket, ['cheri', 'choiceband', null, 'amuletcoin'], 'the shared pocket');

    await page.click(menuButton('resume'));
    await waitUntil(page, isPocketAsking);
    await page.click('#ask-ok .glitch-button');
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
