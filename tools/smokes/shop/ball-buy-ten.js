// Main Menu Shop, Pokeballs (#137): Shift+Enter buys 10 balls at the card's price each, drawn across both bought
// belts (belt 2 holds the four past slot 6).
'use strict';
const { openBalls, readBalls } = require('../lib/shop-balls.js');
const { pokeBelt } = require('../lib/catch.js');
const { cursorTo, shortPrices, showsPrice } = require('../lib/shop.js');
const { waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const COINS = 100000;
const BOUGHT = 10;

module.exports = {
  async run(page) {
    await openBalls(page, COINS, pokeBelt(12, 0));
    await cursorTo(page, 'ball-poke');
    const before = await readBalls(page);
    await page.keyboard.down('Shift');
    await page.keyboard.down('Enter');
    await waitFrames(page, 2);
    await page.keyboard.up('Enter');
    await page.keyboard.up('Shift');
    await waitFrames(page, 2);
    const after = await readBalls(page);
    const each = (before.coins - after.coins) / BOUGHT,
      label = before.cards.find((card) => card.id === 'poke').label;
    expectState(
      {
        poke: after.counts.poke,
        labelShowedEach: showsPrice(label, await shortPrices(page, [each]), each),
        ballsOnBelt: after.ballsOnBelt,
      },
      { poke: BOUGHT, labelShowedEach: true, ballsOnBelt: [6, 4, 0] },
      'ten Poke Balls bought'
    );
  },
};
