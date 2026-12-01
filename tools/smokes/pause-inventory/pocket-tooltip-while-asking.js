// While the pocket prompt asks (#90), a pocket item's tooltip passes the shared checks, so it is on top across its
// whole box (Jess, 2026-11-11: it was under the next slot), and it uses Michroma (the HudModule face, decision
// 2026-11-20-155-every-tooltip-is-michroma).
'use strict';
const { SLOT, openInventory, dragTo, hoverForTooltip, isPocketAsking } = require('../lib/pause-inventory.js');
const { waitUntil } = require('../lib/setup.js');
const { tooltipProblems } = require('../../smoke-tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openInventory(page);
    await dragTo(page, SLOT.held, SLOT.pocket(1));
    await page.keyboard.press('Escape');
    await waitUntil(page, isPocketAsking);
    const tip = await hoverForTooltip(page, SLOT.pocket(1));
    expectState(
      { problems: tooltipProblems(tip), michroma: !!tip && /HudModule/.test(tip.font) },
      { problems: [], michroma: true },
      'the pocket tooltip while the prompt asks'
    );
  },
};
