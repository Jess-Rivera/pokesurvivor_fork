// Main Menu Shop, Team Items (#140, #139 8c): the counted items are their own blocks after the team items, one headed
// block per kind, with one card for every evolution item (G.EvoItems.LIST) and every fatigue item
// (G.FatigueItems.LIST), and no other.
'use strict';
const { SHOP, openTeamItems } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

const COUNTED_KINDS = 2;

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich);
    const blocks = await page.evaluate(() => ({
      headings: document.querySelectorAll('#shop-items .shop-evo-heading').length,
      cards: [...document.querySelectorAll('#shop-items .shop-evo-card')].map((card) => card.dataset.item).sort(),
      table: [...G.EvoItems.LIST, ...G.FatigueItems.LIST].map((item) => item.id).sort(),
    }));
    expectState(
      { headings: blocks.headings, cards: blocks.cards },
      { headings: COUNTED_KINDS, cards: blocks.table },
      'the counted item blocks'
    );
  },
};
