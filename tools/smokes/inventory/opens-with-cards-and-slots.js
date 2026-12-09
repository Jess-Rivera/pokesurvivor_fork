// Main Menu Inventory (#149d): it opens over the Main Menu with one card per unlocked team item, and the slot panels
// show one lit panel per bought slot, dimmed up to the cap.
'use strict';
const { openInventory, readInventory } = require('../lib/inventory.js');
const { expectState } = require('../lib/expect.js');

const SLOTS_BOUGHT = 3;

module.exports = {
  async run(page) {
    await openInventory(page, SLOTS_BOUGHT, []);
    const view = await readInventory(page);
    expectState(
      {
        menu: view.menu,
        cards: view.cards.length,
        slots: view.slots.length,
        lit: view.slots.filter((slot) => !slot.dimmed).length,
      },
      { menu: true, cards: view.unlocked, slots: view.slotCap, lit: SLOTS_BOUGHT },
      'the Inventory (' + view.cards.length + ' cards)'
    );
  },
};
