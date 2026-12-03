// Main Menu Inventory (#149d): with every bought slot full, the other cards read Swap, can be pressed, and the keys'
// cursor reaches them.
'use strict';
const { openInventory, readInventory, keyOnCard } = require('../lib/inventory.js');
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const { plain } = await openInventory(page, 2, []);
    await openInventory(page, 2, [plain[0], plain[1]]);
    const view = await readInventory(page);
    const others = view.cards.filter((card) => !view.loadout.includes(card.id));
    await keyOnCard(page, plain[2], 'ArrowDown'); // a key moves off and back: the cursor takes the Swap buttons
    await tapKey(page, 'ArrowUp');
    const reached = (await readInventory(page)).cursorOn;
    expectState(
      {
        wrong: others.filter((card) => card.label !== 'Swap' || card.disabled).map((card) => card.id),
        reached: reached.startsWith('item-'),
      },
      { wrong: [], reached: true },
      'the Swap cards (cursor on ' + reached + ')'
    );
  },
};
