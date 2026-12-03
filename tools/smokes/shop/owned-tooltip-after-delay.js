// Main Menu Shop, Team Items (#102): the mouse resting on an owned square shows no tooltip before the Tooltip Delay
// (0.4 s by default), then one naming the item that passes the shared tooltip checks.
'use strict';
const { SHOP, openTeamItems } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');
const {
  TOOLTIP_CHECK,
  lapseWarmWindow,
  tooltipDelayMs,
  readTooltip,
  tooltipProblems,
} = require('../lib/tooltip-checks.js');

const OWNED_SQUARE = '.shop-owned-grid [data-cursor-id^="own-"]';
const DEFAULT_DELAY_MS = 400;
const EARLY_MS = 150;

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich, 2);
    const delayMs = await tooltipDelayMs(page);
    await lapseWarmWindow(page);
    const box = await (await page.$(OWNED_SQUARE)).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(EARLY_MS);
    const early = await readTooltip(page, OWNED_SQUARE);
    await page.waitForTimeout(delayMs - EARLY_MS + TOOLTIP_CHECK.settleMs);
    const late = await readTooltip(page, OWNED_SQUARE);
    const itemName = await page.evaluate(
      (selector) => G.Items.BY[document.querySelector(selector).dataset.cursorId.slice(4)].name,
      OWNED_SQUARE
    );
    expectState(
      { delayMs, early: !!early, namesItem: !!late && late.text.includes(itemName), problems: tooltipProblems(late) },
      { delayMs: DEFAULT_DELAY_MS, early: false, namesItem: true, problems: [] },
      'the owned square tooltip'
    );
  },
};
