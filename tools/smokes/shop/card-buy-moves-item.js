// Main Menu Shop, Team Items (#149c): a card's Buy, confirmed, moves the item from the sale grid to the owned grid
// and spends exactly the price its label showed.
'use strict';
const { SHOP, openTeamItems, readTeamItems, clickAndConfirm, shortPrices, showsPrice } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich);
    const before = await readTeamItems(page);
    const bought = before.cards[0];
    await clickAndConfirm(page, '#shop-items .shop-card[data-item="' + bought.id + '"] button');
    const after = await readTeamItems(page);
    const spent = before.coins - after.coins;
    expectState(
      {
        stillForSale: after.cards.some((card) => card.id === bought.id),
        owned: after.owned.includes(bought.name),
        labelShowedSpent: showsPrice(bought.label, await shortPrices(page, [spent]), spent),
      },
      { stillForSale: false, owned: true, labelShowedSpent: true },
      'after buying ' + bought.id + ' (label "' + bought.label + '", spent ' + spent + ')'
    );
  },
};
