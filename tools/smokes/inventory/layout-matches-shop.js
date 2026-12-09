// Main Menu Inventory layout (Jess 2026-11-17): no frame inside the window; the cards, the slots and the Shop button
// sit in the window itself; Exit sits where the Shop's Exit does in its own window.
'use strict';
const { openInventory } = require('../lib/inventory.js');
const { openShopTab } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openInventory(page, 2, []);
    const inventory = await page.evaluate(() => {
      const windowRect = document.getElementById('inv-window').getBoundingClientRect();
      const inside = (selector) => {
        const rect = document.querySelector(selector).getBoundingClientRect();
        return (
          rect.left >= windowRect.left &&
          rect.right <= windowRect.right &&
          rect.top >= windowRect.top &&
          rect.bottom <= windowRect.bottom
        );
      };
      const exit = document.querySelector('#scr-inventory [data-action="inv-exit"]').getBoundingClientRect();
      return {
        framed: !!document.querySelector('#scr-inventory .inv-frame, #scr-inventory .shop-owned'),
        inside: inside('.inv-cards') && inside('.inv-slots') && inside('[data-action="inv-shop"]'),
        exit: [exit.left - windowRect.left, exit.top - windowRect.top].map(Math.round),
      };
    });
    await page.evaluate(() => G.UI.hide('scr-inventory'));
    await openShopTab(page, 'items', 0);
    const shopExit = await page.evaluate(() => {
      const windowRect = document.querySelector('#scr-gacha .shop-window').getBoundingClientRect(),
        exit = document.querySelector('[data-action="shop-exit"]').getBoundingClientRect();
      return [exit.left - windowRect.left, exit.top - windowRect.top].map(Math.round);
    });
    expectState(inventory, { framed: false, inside: true, exit: shopExit }, 'the Inventory layout');
  },
};
