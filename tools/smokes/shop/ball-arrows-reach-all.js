// Main Menu Shop, Pokeballs keys (#149e): the arrows reach every ball card's button, the belt Buy, Sell and Exit.
'use strict';
const { openBalls, readBalls } = require('../lib/shop-balls.js');
const { cursorTo } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openBalls(page, 0);
    const balls = await readBalls(page);
    const wanted = [
      ...balls.catalog.map((ball) => 'ball-' + ball.id),
      'belt-' + (balls.boughtBelts + 1),
      'sell',
      'shop-exit',
    ];
    const missed = [];
    for (const id of wanted) if (!(await cursorTo(page, id))) missed.push(id);
    expectState(missed, [], 'controls the arrows never reached');
  },
};
