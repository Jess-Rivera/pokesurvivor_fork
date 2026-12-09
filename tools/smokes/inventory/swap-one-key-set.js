// Main Menu Inventory (#153, one key set): Space starts a swap as Enter does, and the movement keys walk the slots as
// the arrows do.
'use strict';
const { openInventory, readInventory, keyOnCard } = require('../lib/inventory.js');
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const { plain } = await openInventory(page, 2, []);
    await openInventory(page, 2, [plain[0], plain[1]]);
    const downLetter = await page.evaluate(() =>
      G.Input.bindingsOf('move_down')
        .find((code) => code.startsWith('key'))
        .slice(3)
    );
    await keyOnCard(page, plain[3], 'Space');
    const line = (await readInventory(page)).swapLine;
    await tapKey(page, downLetter);
    const slot = (await readInventory(page)).cursorOn;
    expectState({ line, slot }, { line: 'Select a slot to swap.', slot: 'slot-1' }, 'Space, then the down letter');
  },
};
