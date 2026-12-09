// Main Menu Inventory (#149d): Shop, by Enter, leaves the Inventory for the Shop on Team Items, over the Main Menu;
// Esc with no swap open leaves it for the Main Menu; Exit returns to the Main Menu.
'use strict';
const { openInventory, readInventory } = require('../lib/inventory.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openInventory(page, 2, []);
    await page.hover('#scr-inventory [data-action="inv-shop"]');
    await tapKey(page, 'Enter');
    await waitUntil(page, () => G.UI.isOpen('scr-gacha'));
    const toShop = await readInventory(page);
    const tab = await page.evaluate(() =>
      [...document.querySelectorAll('.shop-tab.is-selected')].map((element) => element.dataset.tab)
    );
    expectState(
      { inventory: toShop.inventory, menu: toShop.menu, tab },
      { inventory: false, menu: true, tab: ['items'] },
      'Shop by Enter'
    );
    await page.evaluate(() => {
      G.UI.hide('scr-gacha');
      G.InventoryUI.open();
    });
    await tapKey(page, 'Escape');
    await waitUntil(page, () => !G.UI.isOpen('scr-inventory') && G.UI.isOpen('scr-menu'));
    await page.evaluate(() => G.InventoryUI.open());
    await page.click('#scr-inventory [data-action="inv-exit"]');
    await waitUntil(page, () => !G.UI.isOpen('scr-inventory') && !G.UI.isOpen('scr-gacha') && G.UI.isOpen('scr-menu'));
  },
};
