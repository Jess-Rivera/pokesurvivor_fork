// Main Menu Shop, Pokeballs (#137, #128 S6): three belts of six wells; the bought ones hold the save's balls, the
// others are locked; one belt Buy, at the next belt's price.
'use strict';
const { readBalls, openBalls } = require('../lib/shop-balls.js');
const { shortPrices, showsPrice } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

const SLOTS_PER_BELT = 6;

module.exports = {
  async run(page) {
    await openBalls(page, 0);
    const balls = await readBalls(page);
    const shorts = await shortPrices(page, [balls.nextBeltPrice]);
    expectState(
      {
        beltSlots: balls.beltSlots,
        beltWells: balls.beltWells,
        lockedBelts: balls.lockedBelts,
        ballsDrawn: balls.ballsDrawn,
        beltBuys: balls.beltBuys.length,
        buyPriced: showsPrice(balls.beltBuys[0] || '', shorts, balls.nextBeltPrice),
      },
      {
        beltSlots: [SLOTS_PER_BELT, SLOTS_PER_BELT, SLOTS_PER_BELT],
        beltWells: [SLOTS_PER_BELT, SLOTS_PER_BELT, SLOTS_PER_BELT],
        lockedBelts: 3 - balls.boughtBelts,
        ballsDrawn: Math.min(balls.ballsOwned, balls.boughtBelts * SLOTS_PER_BELT),
        beltBuys: 1,
        buyPriced: true,
      },
      'the belts'
    );
  },
};
