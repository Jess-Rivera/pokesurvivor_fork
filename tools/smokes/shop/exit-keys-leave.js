// Main Menu Shop keys (#149a): no tab takes the cursor; it opens on Exit, Enter there leaves for the Main Menu, and
// Esc leaves too.
'use strict';
const { openShopFromMenu, readShop } = require('../lib/shop.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openShopFromMenu(page);
    await tapKey(page, 'Shift');
    const opened = await readShop(page);
    const cornersOnTab = await page.evaluate(() => !!document.querySelector('.shop-tab .hud-cursor'));
    expectState({ cursorOn: opened.cursorOn, cornersOnTab }, { cursorOn: 'shop-exit', cornersOnTab: false }, 'opened');
    await tapKey(page, 'Enter');
    await waitUntil(page, () => !G.UI.isOpen('scr-gacha') && G.UI.isOpen('scr-menu'));
    await openShopFromMenu(page);
    await tapKey(page, 'Escape');
    await waitUntil(page, () => !G.UI.isOpen('scr-gacha') && G.UI.isOpen('scr-menu'));
  },
};
