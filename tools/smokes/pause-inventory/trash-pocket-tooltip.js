// A Trash pocket item's tooltip (#90, #233) passes the shared checks, so it is on top across its whole box (Jess,
// 2026-11-11: it was under the next slot), and it uses Michroma (the HudModule face, decision
// 2026-11-20-155-every-tooltip-is-michroma). Was "while the pocket prompt asks": since #233 the Destroy Items ask is
// modal.dialog, which covers the menu, so no tooltip shows under it.
'use strict';
const { SLOT, openInventory, dragTo, hoverForTooltip } = require('../lib/pause-inventory.js');
const { tooltipProblems } = require('../lib/tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openInventory(page);
    await dragTo(page, SLOT.held, SLOT.pocket(1));
    const tip = await hoverForTooltip(page, SLOT.pocket(1));
    expectState(
      {
        problems: tooltipProblems(tip),
        michroma: !!tip && /HudModule/.test(tip.font),
        namesIt: !!tip && tip.text.includes('Choice Band'),
      },
      { problems: [], michroma: true, namesIt: true },
      'the Trash pocket tooltip'
    );
  },
};
