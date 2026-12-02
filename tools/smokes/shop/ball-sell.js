// Main Menu Shop, Pokeballs (#137c): Sell with nothing held refuses ("Pick up a ball first.") and changes nothing; a
// ball held by keys, by a click or dragged onto Sell is sold: its slot empties, the coins rise by its sell share
// (G.BALL_SELL_SHARE of its price), and no other slot changes.
'use strict';
const { openBalls, readLayout, slotCentre, centreOf, dragBetween } = require('../lib/shop-balls.js');
const { cursorTo, enterForRefusal } = require('../lib/shop.js');
const { tapKey, waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const COINS = 100;
const BELT = { size: 12, slots: ['great', 'poke', 'ultra', ...Array(9).fill(null)], unlocked: ['great', 'ultra'] };

const readSale = async (page) => ({
  coins: await page.evaluate(() => G.DB.save.coins),
  layout: await readLayout(page),
});

module.exports = {
  async run(page) {
    await openBalls(page, COINS, BELT);
    const share = await page.evaluate(() =>
      Object.fromEntries(G.Catch.BALLS.map((ball) => [ball.id, Math.floor(ball.price * G.BALL_SELL_SHARE)]))
    );
    const start = await readSale(page);
    const reached = await cursorTo(page, 'sell');
    const refusal = { reached, ...(await enterForRefusal(page)), after: await readSale(page) };
    await cursorTo(page, 'slot-0');
    await tapKey(page, 'Enter');
    await cursorTo(page, 'sell');
    await tapKey(page, 'Enter');
    const byKeys = await readSale(page);
    const ballPoint = await slotCentre(page, 1);
    await page.mouse.click(ballPoint.x, ballPoint.y);
    await waitFrames(page, 2);
    const sellPoint = await centreOf(page, '#shop-balls .shop-sell');
    await page.mouse.click(sellPoint.x, sellPoint.y);
    await waitFrames(page, 2);
    const byClick = await readSale(page);
    await dragBetween(page, await slotCentre(page, 2), sellPoint);
    await waitFrames(page, 2);
    const byDrag = await readSale(page);
    expectState(
      { refusal, byKeys, byClick, byDrag },
      {
        refusal: { reached: true, toast: 'Pick up a ball first.', asked: false, after: start },
        byKeys: { coins: COINS + share.great, layout: ',poke,ultra,,,,,,,,,' },
        byClick: { coins: COINS + share.great + share.poke, layout: ',,ultra,,,,,,,,,' },
        byDrag: { coins: COINS + share.great + share.poke + share.ultra, layout: ',,,,,,,,,,,' },
      },
      'selling'
    );
  },
};
