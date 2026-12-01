// Keep or sell (#146): Escape confirms and closes the list. With four free places the first four held catches are
// Keeps: the box grows by four, coins rise by exactly the price of the one sold (Pidgey), the save holds no catch any
// more, and one notice gives the totals.
'use strict';
const { openListAfterFall, readList, waitForList } = require('../lib/keep-sell.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openListAfterFall(page, 4);
    const before = await readList(page);
    const pidgeyPrice = await page.evaluate(() => G.Copies.priceFor(16, false));
    await page.keyboard.press('Escape');
    const after = await waitForList(page, (view) => !view.open, 'the list to close');
    expectState(
      {
        keepsBefore: before.keeps,
        boxGrowth: after.box - before.box,
        coinGain: after.coins - before.coins,
        held: after.held,
        notice: /joined your Pokebox/.test(after.toast) && /Pidgey was sold/.test(after.toast),
      },
      { keepsBefore: [true, true, true, true, false], boxGrowth: 4, coinGain: pidgeyPrice, held: 0, notice: true },
      'after Escape (notice: ' + after.toast + ')'
    );
  },
};
