// Main Menu Inventory (#149d): only one Stone can be equipped: a second Stone's Swap goes straight to the first
// Stone's slot, with no slot pick, and toasts "Can only have One Stone equipped."
'use strict';
const { openInventory, readInventory, keyOnCard } = require('../lib/inventory.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const { plain, stones } = await openInventory(page, 2, []);
    await openInventory(page, 2, [plain[0], stones[0]]);
    await keyOnCard(page, stones[1], 'Enter');
    const view = await readInventory(page);
    expectState(
      {
        line: view.swapLine,
        loadout: view.loadout.slice(0, 2),
        toast: view.toast,
      },
      { line: '', loadout: [plain[0], stones[1]], toast: 'Can only have One Stone equipped.' },
      'a second Stone'
    );
  },
};
