// Main Menu Shop, Team Items (#151, #152): with no coins every card Buy keeps its price and its rim with a greyed
// label, at full opacity and not disabled, and the arrows land on them.
'use strict';
const { openTeamItems, readTeamItems, useKeys, cursorTo } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openTeamItems(page, 0);
    const items = await readTeamItems(page);
    const wrong = items.cards
      .filter(
        (card) =>
          card.disabled ||
          !card.refused ||
          !card.labelGreyed ||
          card.opacity !== 1 ||
          !(Number(card.label.replace(/\D/g, '')) > 0)
      )
      .map((card) => card.id);
    await useKeys(page);
    const firstBuy = await page.evaluate(
      () => document.querySelector('#shop-items .shop-card:not(.shop-evo-card) [data-cursor-id]').dataset.cursorId
    );
    expectState(
      { wrong, reached: await cursorTo(page, firstBuy) },
      { wrong: [], reached: true },
      'the unaffordable cards'
    );
  },
};
