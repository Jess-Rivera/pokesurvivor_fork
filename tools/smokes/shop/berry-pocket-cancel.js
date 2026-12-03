// Shop, Berry Pocket (#96): cancelling the Buy confirm spends nothing and keeps 1 slot.
'use strict';
const { waitUntil } = require('../lib/setup.js');
const { openShopTab, clickToConfirm } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openShopTab(page, 'upgrades', 10000);
    await clickToConfirm(page, '[data-action="buy-berry"]');
    await page.click('#ask-no');
    await waitUntil(page, () => document.getElementById('scr-ask').classList.contains('hidden'));
    const save = await page.evaluate(() => ({ coins: G.DB.save.coins, slots: G.Grounds.berrySlots(G.DB.save) }));
    expectState(save, { coins: 10000, slots: 1 }, 'after cancelling');
  },
};
