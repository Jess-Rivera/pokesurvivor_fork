// Main Menu Shop, Pokeballs (#137): Enter on the belt Buy ("Belt 2 <price>") asks nothing, adds six slots for the
// price it showed and unlocks one belt; the next belt's Buy ("Belt 3 <price>") takes its place.
'use strict';
const { openBalls, readBalls } = require('../lib/shop-balls.js');
const { cursorTo, shortPrices, showsPrice } = require('../lib/shop.js');
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const COINS = 100000;
const SLOTS_PER_BELT = 6;

module.exports = {
  async run(page) {
    await openBalls(page, COINS);
    await cursorTo(page, 'belt-2');
    const before = await readBalls(page);
    await tapKey(page, 'Enter');
    const after = await readBalls(page);
    const spent = before.coins - after.coins;
    const shorts = await shortPrices(page, [spent, after.nextBeltPrice]);
    expectState(
      {
        size: after.belt.size,
        asking: after.asking,
        buyShowedSpent: showsPrice(before.beltBuys[0], shorts, spent),
        lockedBelts: after.lockedBelts,
        beltBuys: after.beltBuys.length,
        nextBuy: after.beltBuys[0].startsWith('Belt 3 ') && showsPrice(after.beltBuys[0], shorts, after.nextBeltPrice),
      },
      {
        size: before.belt.size + SLOTS_PER_BELT,
        asking: false,
        buyShowedSpent: before.beltBuys[0].startsWith('Belt 2 '),
        lockedBelts: before.lockedBelts - 1,
        beltBuys: 1,
        nextBuy: true,
      },
      'a belt bought (' + before.beltBuys + ' to ' + after.beltBuys + ')'
    );
  },
};
