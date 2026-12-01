// A drag from the pocket onto the held slot (#90) gives the item to the Pokemon shown, and its effect is back on
// exactly (physical x1.4 for the Choice Band).
'use strict';
const { SLOT, openInventory, dragTo, readInventory } = require('../lib/pause-inventory.js');
const { expectState } = require('../lib/expect.js');

const CHOICE_BAND_PHYSICAL = 1.4;

module.exports = {
  async run(page) {
    const plain = await openInventory(page);
    await dragTo(page, SLOT.held, SLOT.pocket(1));
    await dragTo(page, SLOT.pocket(1), SLOT.held);
    const now = await readInventory(page);
    expectState(
      {
        leadItem: now.leadItem,
        pocket: now.pocket,
        bandOn: Math.abs(now.leadPhys - plain.leadPhys * CHOICE_BAND_PHYSICAL) < 1e-9,
      },
      { leadItem: 'choiceband', pocket: [null, null, null, null], bandOn: true },
      'after the drag onto the held slot'
    );
  },
};
