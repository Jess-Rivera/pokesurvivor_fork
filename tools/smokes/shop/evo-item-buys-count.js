// Main Menu Shop, Team Items (#140): two Buys of an evolution item add two for twice G.EvoItems.PRICE and its card
// stays for sale (a count, not an unlock); the owned panel shows its square with the count; the save holds the count
// (read from the JSON copy G.DB.commit writes for a signed-in player; evo-items-harness covers the load).
'use strict';
const { SHOP, openTeamItems, clickAndConfirm } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

const BUYS = 2;

const readEvoItem = (page, id) =>
  page.evaluate((itemId) => {
    const square = document.querySelector('.shop-owned-grid [data-evo-item="' + itemId + '"]');
    return {
      coins: G.DB.save.coins,
      count: G.EvoItems.count(G.DB.save, itemId),
      forSale: !!document.querySelector('#shop-items .shop-evo-card[data-item="' + itemId + '"]'),
      squareCount: square ? (square.querySelector('.shop-owned-count') || { textContent: '' }).textContent.trim() : '',
      saved: (JSON.parse(JSON.stringify(G.DB.save)).evoItems || {})[itemId],
    };
  }, id);

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich);
    const { id, price } = await page.evaluate(() => ({ id: G.EvoItems.LIST[0].id, price: G.EvoItems.PRICE }));
    const before = await readEvoItem(page, id);
    for (let buy = 0; buy < BUYS; buy++)
      await clickAndConfirm(page, '#shop-items .shop-evo-card[data-item="' + id + '"] button');
    const after = await readEvoItem(page, id);
    expectState(
      { added: after.count - before.count, spent: before.coins - after.coins, forSale: after.forSale },
      { added: BUYS, spent: BUYS * price, forSale: true },
      'two Buys of ' + id
    );
    expectState(
      { squareCount: after.squareCount, saved: after.saved },
      { squareCount: String(after.count), saved: after.count },
      'the owned square and the save'
    );
  },
};
