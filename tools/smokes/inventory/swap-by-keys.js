// Main Menu Inventory (#149d): Swap by keys shows "Select a slot to swap." with the cursor on slot 1; Down and Enter
// swap with slot 2: the new item takes it, the old one leaves the loadout, and the line goes.
'use strict';
const { openInventory, readInventory, keyOnCard } = require('../lib/inventory.js');
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const { plain } = await openInventory(page, 2, []);
    await openInventory(page, 2, [plain[0], plain[1]]);
    await keyOnCard(page, plain[2], 'Enter');
    const started = await readInventory(page);
    await tapKey(page, 'ArrowDown');
    await tapKey(page, 'Enter');
    const swapped = await readInventory(page);
    expectState(
      {
        started: { line: started.swapLine, cursorOn: started.cursorOn },
        loadout: swapped.loadout.slice(0, 2),
        line: swapped.swapLine,
      },
      { started: { line: 'Select a slot to swap.', cursorOn: 'slot-0' }, loadout: [plain[0], plain[2]], line: '' },
      'a swap by keys'
    );
  },
};
