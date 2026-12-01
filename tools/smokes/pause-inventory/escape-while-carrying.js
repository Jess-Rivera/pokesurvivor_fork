// Escape while carrying a picked-up pocket item (#90) puts it back and does not ask: the menu stays open.
'use strict';
const { SLOT, openInventory, dragTo, clickOn, readInventory, nextFrames } = require('../lib/pause-inventory.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openInventory(page);
    await dragTo(page, SLOT.held, SLOT.pocket(1));
    await clickOn(page, SLOT.pocket(1));
    await page.keyboard.press('Escape');
    await nextFrames(page);
    const now = await readInventory(page);
    expectState(
      { carrying: now.carrying, asking: now.asking, open: now.open, pocket: now.pocket },
      { carrying: false, asking: false, open: true, pocket: ['choiceband', null, null, null] },
      'after Escape while carrying'
    );
  },
};
