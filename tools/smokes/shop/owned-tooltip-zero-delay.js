// Main Menu Shop, Team Items (#102): at Tooltip Delay 0 a hovered owned square shows its tooltip at once.
'use strict';
const { SHOP, openTeamItems } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');
const { lapseWarmWindow, readTooltip } = require('../lib/tooltip-checks.js');

const OWNED_SQUARE = '.shop-owned-grid [data-cursor-id^="own-"]';
const AT_ONCE_MS = 60;

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich, 1);
    await page.evaluate(() => G.Settings.set('cursorTooltipDelay', 0));
    await lapseWarmWindow(page);
    const box = await (await page.$(OWNED_SQUARE)).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(AT_ONCE_MS);
    expectState(!!(await readTooltip(page)), true, 'a tooltip 60 ms after the hover');
  },
};
