// Main Menu Shop, Character Upgrades keys (#149b): from Exit the arrows step Team Items Buy, Berry Buy (no wrap past
// it), back right, and Down to Exit; Enter on a Buy asks first, and No spends nothing.
'use strict';
const { SHOP, openUpgrades, readShop, shopKey, readPockets } = require('../lib/shop.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openUpgrades(page, SHOP.rich);
    const walk = [(await readShop(page)).cursorOn];
    for (const key of ['ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowRight', 'ArrowDown'])
      walk.push(await shopKey(page, key));
    expectState(walk, ['shop-exit', 'buy-item', 'buy-berry', 'buy-berry', 'buy-item', 'shop-exit'], 'the arrow walk');
    await shopKey(page, 'ArrowLeft');
    const coins = (await readPockets(page)).coins;
    await tapKey(page, 'Enter');
    await waitUntil(page, () => G.UI.isOpen('scr-ask'));
    await page.click('#ask-no');
    await waitUntil(page, () => !G.UI.isOpen('scr-ask'));
    expectState((await readPockets(page)).coins, coins, 'the coins after No');
  },
};
