// Move Trainer (Move Shop step 4): opening it shows the shop screen and holds the run in the choice state.
'use strict';
const { openMoveShop } = require('../lib/move-shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer');
    const view = await page.evaluate(() => ({ shopOpen: G.UI.isOpen('scr-shop'), state: G.Game.state }));
    expectState(view, { shopOpen: true, state: 'choice' }, 'the Move Trainer over the run');
  },
};
