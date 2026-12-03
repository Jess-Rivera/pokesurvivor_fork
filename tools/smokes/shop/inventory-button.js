// Main Menu Shop, Team Items tab: Inventory, by Enter (Jess 2026-11-17: Enter once closed the Shop and the Inventory
// never showed) or by a click, leaves the Shop for the Inventory screen over the Main Menu.
'use strict';
const { SHOP, openShopTab } = require('../lib/shop.js');
const { tapKey, waitUntil } = require('../lib/setup.js');

const inventoryOverMenu = () => G.UI.isOpen('scr-inventory') && !G.UI.isOpen('scr-gacha') && G.UI.isOpen('scr-menu');

module.exports = {
  async run(page) {
    await page.evaluate(() => G.MenuUI.open());
    await openShopTab(page, 'items', SHOP.rich);
    await page.hover('.shop-inventory button');
    await tapKey(page, 'Enter');
    await waitUntil(page, inventoryOverMenu);
    await page.evaluate(() => G.UI.hide('scr-inventory'));
    await openShopTab(page, 'items', SHOP.rich);
    await page.click('.shop-inventory button');
    await waitUntil(page, inventoryOverMenu);
  },
};
