// Main Menu Shop, Team Items (#102): with a tooltip showing, moving straight on to the next owned square shows its
// tooltip at once (the 600 ms warm window).
'use strict';
const { SHOP, openTeamItems } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');
const { hoverTooltip, readTooltip } = require('../lib/tooltip-checks.js');

const OWNED_SQUARE = '.shop-owned-grid [data-cursor-id^="own-"]';
const AT_ONCE_MS = 60;

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich, 2);
    await hoverTooltip(page, OWNED_SQUARE);
    const second = await page.evaluate((selector) => {
      const square = document.querySelectorAll(selector)[1],
        rect = square.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        name: G.Items.BY[square.dataset.cursorId.slice(4)].name,
      };
    }, OWNED_SQUARE);
    await page.mouse.move(second.x, second.y);
    await page.waitForTimeout(AT_ONCE_MS);
    const tip = await readTooltip(page);
    expectState(!!tip && tip.text.includes(second.name), true, 'the second square tooltip at once');
  },
};
