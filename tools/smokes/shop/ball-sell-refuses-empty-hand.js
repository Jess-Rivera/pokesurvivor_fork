// Main Menu Shop, Pokeballs (#137c): Enter on Sell with nothing held refuses ("Pick up a ball first."), asks nothing
// and changes neither the coins nor the belt.
'use strict';
const { openSaleBelt, readSale } = require('../lib/shop-balls.js');
const { cursorTo, enterForRefusal } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openSaleBelt(page);
    const start = await readSale(page);
    const reached = await cursorTo(page, 'sell');
    expectState(
      { reached, ...(await enterForRefusal(page)), after: await readSale(page) },
      { reached: true, toast: 'Pick up a ball first.', asked: false, after: start },
      'Enter on Sell with nothing held'
    );
  },
};
