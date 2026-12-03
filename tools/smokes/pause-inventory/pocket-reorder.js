// A drag between pocket slots (#90) moves the item to the new slot.
'use strict';
const { SLOT, openInventory, dragTo, readInventory } = require('../lib/pause-inventory.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openInventory(page);
    await dragTo(page, SLOT.held, SLOT.pocket(3));
    await dragTo(page, SLOT.pocket(3), SLOT.pocket(2));
    const now = await readInventory(page);
    expectState(
      { pocket: now.pocket, leadItem: now.leadItem },
      { pocket: [null, 'choiceband', null, null], leadItem: null },
      'after the drag from slot 3 to slot 2'
    );
  },
};
