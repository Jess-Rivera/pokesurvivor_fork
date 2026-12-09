// Keep or sell (#146): a list left unanswered when the game closed does not come back on the next load; the load
// sells every held catch at its price and says what happened ("left open").
'use strict';
const { CATCHES, readList, waitForList } = require('../lib/keep-sell.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const total = await page.evaluate((catches) => {
      const save = G.DB.save;
      save.heldCatches = catches.map((mon) => ({ ...mon }));
      G.DB.commit(true);
      return { coins: save.coins, price: catches.reduce((sum, mon) => sum + G.Copies.priceFor(mon.dex, false), 0) };
    }, CATCHES);
    const before = await readList(page);
    // a guest save is never stored, so a reload starts a new one: run the load's own step instead
    await page.evaluate(() => G.Flow.afterLogin());
    const after = await waitForList(
      page,
      (view) => view.toast !== before.toast && /left open/.test(view.toast),
      'the notice'
    );
    expectState(
      { held: after.held, open: after.open, coins: after.coins },
      { held: 0, open: false, coins: total.coins + total.price },
      'after the load'
    );
  },
};
