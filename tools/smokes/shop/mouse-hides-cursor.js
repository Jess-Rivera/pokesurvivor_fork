// Main Menu Shop (decision 2026-11-17-no-selection-cursor-with-the-mouse): with the mouse no cursor shows anywhere;
// the button under it shows its green rim, and nothing lights over a card or a tab; a key press brings the cursor
// back, on Exit.
'use strict';
const { SHOP, openShopTab, readShop, mouseOnto } = require('../lib/shop.js');
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openShopTab(page, 'items', SHOP.rich);
    const seen = {};
    for (const [name, selector] of [
      ['exit', '.shop-exit button'],
      ['card', '#shop-items .shop-card-icon'],
      ['tab', '.shop-tab[data-tab="tms"]'],
    ]) {
      await mouseOnto(page, selector);
      const view = await readShop(page);
      seen[name] = { cursorOn: view.cursorOn, greenOn: view.greenOn };
    }
    await tapKey(page, 'Shift');
    seen.afterKey = (await readShop(page)).cursorOn;
    expectState(
      seen,
      {
        exit: { cursorOn: '', greenOn: 'shop-exit' },
        card: { cursorOn: '', greenOn: '' },
        tab: { cursorOn: '', greenOn: '' },
        afterKey: 'shop-exit',
      },
      'the cursor with the mouse, then a key'
    );
  },
};
