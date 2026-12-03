// Main Menu Shop, Pokeballs (#137b): Enter on a ball's Buy adds one ball, with no question, for the price its card
// shows, in the first empty slot; every ball already placed stays in its slot.
'use strict';
const { openBalls, readBalls } = require('../lib/shop-balls.js');
const { cursorTo, shortPrices, showsPrice } = require('../lib/shop.js');
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const COINS = 1000;
const BELT_WITH_GAPS = { size: 6, slots: ['poke', null, 'poke', null, null, null], unlocked: [] };

module.exports = {
  async run(page) {
    await openBalls(page, COINS, BELT_WITH_GAPS);
    await cursorTo(page, 'ball-poke');
    const before = await readBalls(page);
    await tapKey(page, 'Enter');
    const after = await readBalls(page);
    const spent = before.coins - after.coins,
      label = before.cards.find((card) => card.id === 'poke').label;
    expectState(
      {
        added: after.counts.poke - before.counts.poke,
        slots: after.belt.slots,
        labelShowedSpent: showsPrice(label, await shortPrices(page, [spent]), spent),
        drawn: after.ballsDrawn - before.ballsDrawn,
        asking: after.asking,
      },
      { added: 1, slots: ['poke', 'poke', 'poke', null, null, null], labelShowedSpent: true, drawn: 1, asking: false },
      'one Poke Ball bought (label "' + label + '", spent ' + spent + ')'
    );
  },
};
