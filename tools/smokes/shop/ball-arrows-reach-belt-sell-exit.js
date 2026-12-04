// Main Menu Shop, Pokeballs keys (#149e): the arrows reach the next belt's Buy, Sell and Exit.
'use strict';
const { openBalls, readBalls } = require('../lib/shop-balls.js');
const { controlsNotReached } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openBalls(page, 0);
    const { boughtBelts } = await readBalls(page);
    const controls = ['belt-' + (boughtBelts + 1), 'sell', 'shop-exit'];
    expectState(await controlsNotReached(page, controls), [], 'controls the arrows never reached');
  },
};
