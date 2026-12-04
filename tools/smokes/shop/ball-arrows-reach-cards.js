// Main Menu Shop, Pokeballs keys (#149e): the arrows reach every ball card's button.
'use strict';
const { openBalls, readBalls } = require('../lib/shop-balls.js');
const { controlsNotReached } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openBalls(page, 0);
    const { catalog } = await readBalls(page);
    const cardButtons = catalog.map((ball) => 'ball-' + ball.id);
    expectState(await controlsNotReached(page, cardButtons), [], 'ball card buttons the arrows never reached');
  },
};
