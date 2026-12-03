// Main Menu Shop, Team Items layout (feel tests, Jess 2026-11-17): the sale grid and its scroll bar end level with the
// bottom of Inventory and Exit; scrolled to its end the last card shows whole; the owned panel sits inside the pane.
'use strict';
const { SHOP, openTeamItems } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich);
    const layout = await page.evaluate(() => {
      const bottom = (selector) => Math.round(document.querySelector(selector).getBoundingClientRect().bottom);
      const box = document.querySelector('.shop-sale .hud-scroll-box');
      box.scrollTop = box.scrollHeight;
      const cards = [...box.querySelectorAll('.shop-card')],
        lastWhole = cards[cards.length - 1].getBoundingClientRect().bottom <= box.getBoundingClientRect().bottom;
      box.scrollTop = 0;
      const pane = document.getElementById('shop-items').getBoundingClientRect(),
        owned = document.querySelector('.shop-owned').getBoundingClientRect();
      return {
        listBottom: bottom('.shop-sale .hud-scroll-box'),
        barBottom: bottom('.shop-sale .hud-scroll-track'),
        inventoryBottom: bottom('.shop-inventory'),
        exitBottom: bottom('.shop-exit'),
        lastWhole,
        ownedInside: owned.right <= pane.right - 1 && owned.top >= pane.top,
      };
    });
    expectState(
      layout,
      {
        listBottom: layout.exitBottom,
        barBottom: layout.exitBottom,
        inventoryBottom: layout.exitBottom,
        exitBottom: layout.exitBottom,
        lastWhole: true,
        ownedInside: true,
      },
      'the Team Items layout'
    );
  },
};
