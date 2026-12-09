// Main Menu Inventory (#149d): with a gap below a filled slot, Equip fills the lowest empty slot (slot 1 under a filled
// slot 2), the save holds it, its slot panel names it and its card reads Unequip; Unequip empties only that slot, and
// pressing a filled slot panel unequips its item.
'use strict';
const { openInventory, readInventory, cardButton } = require('../lib/inventory.js');
const { waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const SLOTS_BOUGHT = 3;

module.exports = {
  async run(page) {
    const { plain } = await openInventory(page, SLOTS_BOUGHT, []);
    await openInventory(page, SLOTS_BOUGHT, [null, plain[0]]);
    const label = (view, id) => view.cards.find((card) => card.id === id).label;
    await page.click(cardButton(plain[1]) + ' button');
    await waitFrames(page, 2);
    const equipped = await readInventory(page);
    const name = equipped.cards.find((card) => card.id === plain[1]).name;
    await page.click(cardButton(plain[1]) + ' button');
    await waitFrames(page, 2);
    const unequipped = await readInventory(page);
    await page.click('#scr-inventory .inv-slots [data-slot="1"]');
    await waitFrames(page, 2);
    const slotPressed = await readInventory(page);
    expectState(
      {
        equip: {
          loadout: equipped.loadout.slice(0, 2),
          label: label(equipped, plain[1]),
          slotName: equipped.slots[0].name,
        },
        unequip: {
          loadout: unequipped.loadout.slice(0, 2).map((id) => id || null),
          label: label(unequipped, plain[1]),
        },
        slotPressed: slotPressed.loadout.includes(plain[0]),
      },
      {
        equip: { loadout: [plain[1], plain[0]], label: 'Unequip', slotName: name },
        unequip: { loadout: [null, plain[0]], label: 'Equip' },
        slotPressed: false,
      },
      'Equip, Unequip and a slot press'
    );
  },
};
