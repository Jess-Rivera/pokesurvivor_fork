// Main Menu Shop, Team Items (feel test, Jess 2026-11-17): the keys' cursor on an owned square shows all four
// corners inside the owned grid's scroll box (not clipped).
'use strict';
const { SHOP, openTeamItems, useKeys, cursorToFirstOwned } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich, 2);
    await useKeys(page);
    const ownedId = await cursorToFirstOwned(page);
    const reached = ownedId.startsWith('own-');
    const corners = await page.evaluate(() => {
      const all = [...document.querySelectorAll('.shop-owned-grid .hud-cursor')],
        box = document.querySelector('.shop-owned .hud-scroll-box').getBoundingClientRect();
      return {
        count: all.length,
        inside: all.every((corner) => {
          const rect = corner.getBoundingClientRect();
          return rect.left >= box.left && rect.right <= box.right && rect.top >= box.top && rect.bottom <= box.bottom;
        }),
      };
    });
    expectState({ reached, ...corners }, { reached: true, count: 4, inside: true }, 'the corners on ' + ownedId);
  },
};
