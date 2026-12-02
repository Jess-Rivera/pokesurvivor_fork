// Main Menu Shop (#149a): the Shop opens over the Main Menu, which stays shown; the rail has four tabs, and each tab
// shows its own pane, alone, as the one selected tab.
'use strict';
const { openShopFromMenu, readShop } = require('../lib/shop.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const TABS = ['upgrades', 'items', 'tms', 'balls'];

module.exports = {
  async run(page) {
    await openShopFromMenu(page);
    const opened = await readShop(page);
    const tabs = await page.evaluate(() => [...document.querySelectorAll('.shop-tab')].map((tab) => tab.dataset.tab));
    expectState(
      { shop: opened.shop, menu: opened.menu, tabs: [...tabs].sort() },
      { shop: true, menu: true, tabs: [...TABS].sort() },
      'the Shop over the Main Menu'
    );
    for (const tab of tabs) {
      await page.click('.shop-tab[data-tab="' + tab + '"]');
      await waitUntil(page, (name) => !!document.querySelector('.shop-tab.is-selected[data-tab="' + name + '"]'), tab);
      const view = await readShop(page);
      expectState(
        { panes: view.panes, selected: view.selected },
        { panes: ['shop-' + tab], selected: [tab] },
        'the ' + tab + ' tab'
      );
    }
  },
};
