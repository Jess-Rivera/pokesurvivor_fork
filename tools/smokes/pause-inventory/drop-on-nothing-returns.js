// A pocket item dropped on no slot or Pokemon (#90) goes back where it came from, and nothing stays carried.
'use strict';
const { SLOT, AWAY_POINT, openInventory, dragTo, readInventory } = require('../lib/pause-inventory.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openInventory(page);
    await dragTo(page, SLOT.held, SLOT.pocket(1));
    await dragTo(page, SLOT.pocket(1), AWAY_POINT);
    const now = await readInventory(page);
    expectState(
      { pocket: now.pocket, leadItem: now.leadItem, carrying: now.carrying },
      { pocket: ['choiceband', null, null, null], leadItem: null, carrying: false },
      'after a drop on nothing'
    );
  },
};
