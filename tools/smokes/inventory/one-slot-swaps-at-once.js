// Main Menu Inventory (Jess 2026-11-17): with one slot bought and filled, another card reads Swap and swaps with it at
// once, with no slot pick.
'use strict';
const { openInventory, readInventory, keyOnCard } = require('../lib/inventory.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const { plain } = await openInventory(page, 1, []);
    await openInventory(page, 1, [plain[0]]);
    const label = (await readInventory(page)).cards.find((card) => card.id === plain[1]).label;
    await keyOnCard(page, plain[1], 'Enter');
    const view = await readInventory(page);
    expectState(
      { label, line: view.swapLine, loadout: view.loadout.slice(0, 1) },
      { label: 'Swap', line: '', loadout: [plain[1]] },
      'Swap with one slot'
    );
  },
};
