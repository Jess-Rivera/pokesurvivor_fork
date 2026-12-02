// Main Menu Shop, Team Items (feel test, Jess 2026-11-17): moving down the sale cards by key shows each whole card in
// its scroll box, and the pane itself never scrolls (the search bars and the owned panel stay unclipped).
'use strict';
const { SHOP, openTeamItems, useKeys, cursorTo, shopKey } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

const ROWS_DOWN = 4;

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich);
    await useKeys(page);
    const firstBuy = await page.evaluate(
      () => document.querySelector('#shop-items .shop-card [data-cursor-id]').dataset.cursorId
    );
    await cursorTo(page, firstBuy);
    const steps = [];
    for (let row = 0; row < ROWS_DOWN; row++) {
      const id = await shopKey(page, 'ArrowDown');
      steps.push(
        await page.evaluate((cursorId) => {
          const card = document.querySelector('[data-cursor-id="' + cursorId + '"]').closest('.shop-card'),
            box = card.closest('.hud-scroll-box').getBoundingClientRect(),
            rect = card.getBoundingClientRect();
          return {
            onCard: cursorId.startsWith('sale-'),
            whole: rect.top >= box.top - 1 && rect.bottom <= box.bottom + 1,
          };
        }, id)
      );
    }
    const pane = await page.evaluate(() => {
      const paneElement = document.getElementById('shop-items'),
        paneRect = paneElement.getBoundingClientRect();
      const inside = (selector) => {
        const rect = document.querySelector(selector).getBoundingClientRect();
        return rect.top >= paneRect.top && rect.left >= paneRect.left;
      };
      return {
        scrollTop: paneElement.scrollTop,
        unclipped: ['.shop-sale-search', '.shop-owned', '.shop-owned-search'].every(inside),
      };
    });
    expectState(
      { steps, pane },
      { steps: steps.map(() => ({ onCard: true, whole: true })), pane: { scrollTop: 0, unclipped: true } },
      'moving down the cards'
    );
  },
};
