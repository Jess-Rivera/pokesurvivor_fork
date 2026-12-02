// Main Menu Shop (#102): Esc with a tooltip open closes only the tooltip and the Shop stays; the next Esc leaves the
// Shop.
'use strict';
const { SHOP, openTeamItems } = require('../lib/shop.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');
const { hoverTooltip, readTooltip } = require('../lib/tooltip-checks.js');

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich, 1);
    const shown = await hoverTooltip(page, '.shop-owned-grid [data-cursor-id^="own-"]');
    await tapKey(page, 'Escape');
    const afterFirst = { tip: !!(await readTooltip(page)), shop: await page.evaluate(() => G.UI.isOpen('scr-gacha')) };
    expectState({ shown: !!shown, afterFirst }, { shown: true, afterFirst: { tip: false, shop: true } }, 'first Esc');
    await tapKey(page, 'Escape');
    await waitUntil(page, () => !G.UI.isOpen('scr-gacha'));
  },
};
