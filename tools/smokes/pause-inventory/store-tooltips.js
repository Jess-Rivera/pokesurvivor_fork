// Inventory tooltips (#90, #102): hovering the berry and the run item shows each one's name in a tooltip that passes
// the shared checks (the page's one layer, inside the window, on top across its box, no Spanish); leaving the square
// hides it.
'use strict';
const { SLOT, openInventory, hoverForTooltip, moveMouseAway } = require('../lib/pause-inventory.js');
const { readTooltip, tooltipProblems } = require('../../smoke-tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

const readName = (tip) => ({ hasTip: !!tip, problems: tooltipProblems(tip), text: tip && tip.text });

module.exports = {
  async run(page) {
    await openInventory(page);
    const berry = readName(await hoverForTooltip(page, SLOT.berry(1)));
    expectState(
      { ...berry, namesIt: !!berry.text && berry.text.includes('Cheri Berry') },
      { ...berry, hasTip: true, problems: [], namesIt: true },
      'the berry tooltip'
    );
    const runItem = readName(await hoverForTooltip(page, SLOT.runItem(1)));
    expectState(
      { ...runItem, namesIt: !!runItem.text && runItem.text.includes('Amulet Coin') },
      { ...runItem, hasTip: true, problems: [], namesIt: true },
      'the run item tooltip'
    );
    await moveMouseAway(page);
    expectState(await readTooltip(page), null, 'the tooltip after leaving the square');
  },
};
