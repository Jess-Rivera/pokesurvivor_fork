// Main Menu Shop, Character Upgrades (#149b): the Team Items slots' Buy, confirmed, adds one slot and one lit square
// for the price its label showed (the Berry Pocket's own buy: shop/berry-pocket-buy).
'use strict';
const { SHOP, openUpgrades, readPockets, clickAndConfirm, shortPrices, showsPrice } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openUpgrades(page, SHOP.rich);
    const before = await readPockets(page);
    await clickAndConfirm(page, '[data-action="buy-item"]');
    const after = await readPockets(page);
    const spent = before.coins - after.coins;
    expectState(
      {
        owned: after.item.owned,
        lit: after.item.lit,
        labelShowedSpent: showsPrice(before.item.label, await shortPrices(page, [spent]), spent),
      },
      { owned: before.item.owned + 1, lit: before.item.lit + 1, labelShowedSpent: true },
      'the Team Items slots after a Buy (label "' + before.item.label + '", spent ' + spent + ')'
    );
  },
};
