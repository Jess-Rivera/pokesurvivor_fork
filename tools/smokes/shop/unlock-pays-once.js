// Main Menu Shop, Pokeballs (decision 2026-11-19-155-dialog-clean-cancel-state-and-input-modes): Enter on the Great
// Ball's Unlock asks nothing and pays the price it showed; the card turns lit and reads Buy at the ball's price.
'use strict';
const { openBalls, readBalls } = require('../lib/shop-balls.js');
const { cursorTo, shortPrices, showsPrice } = require('../lib/shop.js');
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const COINS = 100000;

module.exports = {
  async run(page) {
    await openBalls(page, COINS);
    await cursorTo(page, 'ball-great');
    const before = await readBalls(page);
    await tapKey(page, 'Enter');
    const after = await readBalls(page);
    const spent = before.coins - after.coins,
      greatBefore = before.cards.find((card) => card.id === 'great'),
      greatAfter = after.cards.find((card) => card.id === 'great'),
      ball = after.catalog.find((entry) => entry.id === 'great');
    const shorts = await shortPrices(page, [spent, ball.price]);
    expectState(
      {
        unlocked: after.belt.unlocked.includes('great'),
        asking: after.asking,
        unlockShowedSpent: showsPrice(greatBefore.label, shorts, spent),
        dimmed: greatAfter.dimmed,
        buyAtPrice: greatAfter.label.startsWith('Buy') && showsPrice(greatAfter.label, shorts, ball.price),
      },
      { unlocked: true, asking: false, unlockShowedSpent: true, dimmed: false, buyAtPrice: true },
      'the Great Ball after Unlock (' + greatBefore.label + ' to ' + greatAfter.label + ')'
    );
  },
};
