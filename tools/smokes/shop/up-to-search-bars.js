// Main Menu Shop, Team Items keys (feel test 2, Jess 2026-11-17): Up goes row by row through the sale cards (even to a
// row scrolled out of sight) and reaches the sale search bar only from the top row; on a search bar the cursor shows
// no corners, only the bar's green rim; Down comes back into the same grid; Enter there starts typing. Up from the
// owned grid's top row goes to its own search bar, and Down comes back.
'use strict';
const { SHOP, openTeamItems, useKeys, cursorTo, cursorToFirstOwned, shopKey } = require('../lib/shop.js');
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const GREEN_RIM = 'rgb(56, 208, 48)';

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich, 2);
    await useKeys(page);
    const ids = await page.evaluate(() => ({
      firstBuy: document.querySelector('#shop-items .shop-card [data-cursor-id]').dataset.cursorId,
    }));
    await cursorToFirstOwned(page);
    const owned = [await shopKey(page, 'ArrowUp'), await shopKey(page, 'ArrowDown')];
    await cursorTo(page, ids.firstBuy);
    const sale = [
      await shopKey(page, 'ArrowDown'),
      await shopKey(page, 'ArrowDown'),
      await shopKey(page, 'ArrowUp'),
      await shopKey(page, 'ArrowUp'),
      await shopKey(page, 'ArrowUp'),
    ];
    const searchLook = await page.evaluate(
      (green) =>
        !document.querySelector('#scr-gacha .hud-cursor') &&
        getComputedStyle(document.querySelector('.shop-sale-search')).borderTopColor === green,
      GREEN_RIM
    );
    const back = await shopKey(page, 'ArrowDown');
    await shopKey(page, 'ArrowUp');
    await tapKey(page, 'Enter');
    const typing = await page.evaluate(() => document.activeElement.classList.contains('shop-sale-search'));
    await tapKey(page, 'Escape');
    expectState(
      {
        owned: [owned[0], owned[1].startsWith('own-')],
        saleRows: sale.slice(0, 4).every((id) => id.startsWith('sale-')),
        rowByRow: sale[2] === sale[0] && sale[3] === ids.firstBuy,
        fromTop: sale[4],
        searchLook,
        back: back.startsWith('sale-'),
        typing,
      },
      {
        owned: ['search-owned', true],
        saleRows: true,
        rowByRow: true,
        fromTop: 'search-sale',
        searchLook: true,
        back: true,
        typing: true,
      },
      'Up and Down at the search bars (' + sale.join(' > ') + ')'
    );
  },
};
