// Main Menu Shop keys (#149a): Q switches to the tab above (Character Upgrades to Pokeballs), E to the tab below.
'use strict';
const { SHOP, openShopTab, readShop } = require('../lib/shop.js');
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openShopTab(page, 'upgrades', SHOP.rich);
    await tapKey(page, 'q');
    const afterQ = await readShop(page);
    await tapKey(page, 'e');
    const afterE = await readShop(page);
    expectState(
      { q: [afterQ.selected, afterQ.panes], e: [afterE.selected, afterE.panes] },
      { q: [['balls'], ['shop-balls']], e: [['upgrades'], ['shop-upgrades']] },
      'the tab after Q, then E'
    );
  },
};
