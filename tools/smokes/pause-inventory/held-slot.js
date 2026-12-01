// The held slot in the Pokemon detail (#90): the square only (no name, no buttons), and its tooltip names the Choice
// Band and passes the shared tooltip checks.
'use strict';
const { SLOT, openInventory, hoverForTooltip } = require('../lib/pause-inventory.js');
const { tooltipProblems } = require('../../smoke-tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openInventory(page);
    const held = await page.evaluate(() => ({
      filled: !!document.querySelector('.pm-detail-held .hud-grid-slot.is-filled'),
      names: document.querySelectorAll('.pm-held-name').length,
      buttons: document.querySelectorAll('.pm-detail-held button').length,
    }));
    expectState(held, { filled: true, names: 0, buttons: 0 }, 'the held slot');
    const tip = await hoverForTooltip(page, SLOT.held);
    expectState(
      { problems: tooltipProblems(tip), namesIt: !!tip && tip.text.includes('Choice Band') },
      { problems: [], namesIt: true },
      'the held item tooltip'
    );
  },
};
