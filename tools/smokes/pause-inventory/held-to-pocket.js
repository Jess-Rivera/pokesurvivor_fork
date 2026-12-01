// A drag from the held slot to the pocket (#90): the item leaves the Pokemon for pocket slot 1, its effect ends
// exactly (physical power back to plain), and the held slot shows empty.
'use strict';
const { SLOT, openInventory, dragTo, readInventory } = require('../lib/pause-inventory.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const plain = await openInventory(page);
    await dragTo(page, SLOT.held, SLOT.pocket(1));
    const now = await readInventory(page);
    const heldShown = await page.evaluate(() => !!document.querySelector('.pm-detail-held .hud-grid-slot.is-filled'));
    expectState(
      {
        leadItem: now.leadItem,
        pocket: now.pocket,
        effectOff: Math.abs(now.leadPhys - plain.leadPhys) < 1e-9,
        heldShown,
      },
      { leadItem: null, pocket: ['choiceband', null, null, null], effectOff: true, heldShown: false },
      'after the drag'
    );
  },
};
