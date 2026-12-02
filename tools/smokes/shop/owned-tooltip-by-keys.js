// Main Menu Shop, Team Items (#102): by keys, resting the cursor on an owned square shows its tooltip only after the
// Tooltip Delay (the warm window lapsed), naming the item.
'use strict';
const { SHOP, openTeamItems, useKeys, cursorToFirstOwned } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');
const { TOOLTIP_CHECK, lapseWarmWindow, tooltipDelayMs, readTooltip } = require('../lib/tooltip-checks.js');

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich, 2);
    await lapseWarmWindow(page);
    await useKeys(page);
    const at = await cursorToFirstOwned(page);
    const early = await readTooltip(page);
    await page.waitForTimeout((await tooltipDelayMs(page)) + TOOLTIP_CHECK.settleMs);
    const late = await readTooltip(page);
    const itemName = at.startsWith('own-') ? await page.evaluate((id) => G.Items.BY[id.slice(4)].name, at) : '';
    expectState(
      { on: at.startsWith('own-'), early: !!early, namesItem: !!late && late.text.includes(itemName) },
      { on: true, early: false, namesItem: true },
      'the tooltip by keys on ' + at
    );
  },
};
