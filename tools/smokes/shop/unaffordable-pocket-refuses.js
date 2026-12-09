// Main Menu Shop, Character Upgrades (#151, #152): with no coins both pocket Buys keep their price and rim with a
// greyed label, at full opacity and not disabled, and take the cursor; Enter on each toasts "Unable to Afford", asks
// nothing and spends nothing.
'use strict';
const { openUpgrades, readPockets, cursorTo, enterForRefusal } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

const POCKETS = ['berry', 'item'];

module.exports = {
  async run(page) {
    await openUpgrades(page, 0);
    const before = await readPockets(page);
    const result = {};
    for (const key of POCKETS) {
      const pocket = before[key];
      const reached = await cursorTo(page, 'buy-' + key);
      const press = await enterForRefusal(page);
      const after = await readPockets(page);
      result[key] = {
        look: pocket.refused && pocket.labelGreyed && pocket.opacity === 1 && !pocket.disabled,
        priced: /\d/.test(pocket.label),
        reached,
        press,
        coins: after.coins,
        owned: after[key].owned,
      };
    }
    const refused = (key) => ({
      look: true,
      priced: true,
      reached: true,
      press: { toast: 'Unable to Afford', asked: false },
      coins: 0,
      owned: before[key].owned,
    });
    expectState(result, { berry: refused('berry'), item: refused('item') }, 'the unaffordable pockets');
  },
};
