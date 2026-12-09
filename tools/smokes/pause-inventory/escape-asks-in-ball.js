// Escape with items in the Trash pocket (#90, #233 D8) asks instead of resuming: the menu stays and the game stays
// paused while modal.dialog.negative asks "Destroy Items?", its note naming the items in well order, separated by
// commas, its buttons Destroy Items (negative) and Cancel, and the focus on Cancel.
'use strict';
const { SLOT, openInventory, dragTo, readInventory, isPocketAsking } = require('../lib/pause-inventory.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

function readDialog(page) {
  return page.evaluate(() => {
    const text = (id) => document.getElementById(id).textContent.trim(),
      button = (id) => document.querySelector('#' + id + ' .glitch-button');
    return {
      title: text('ask-title'),
      message: text('ask-msg'),
      note: text('ask-note'),
      buttons: [text('ask-ok'), text('ask-no')],
      confirmNegative: button('ask-ok').classList.contains('glitch-negative'),
      focus: ['ask-ok', 'ask-no'].filter((id) => button(id).classList.contains('focused')),
    };
  });
}

module.exports = {
  async run(page) {
    await openInventory(page);
    await dragTo(page, SLOT.berry(1), SLOT.pocket(1));
    await dragTo(page, SLOT.held, SLOT.pocket(2));
    await page.keyboard.press('Escape');
    await waitUntil(page, isPocketAsking);
    const now = await readInventory(page);
    expectState(
      { open: now.open, game: now.game, asking: now.asking, ...(await readDialog(page)) },
      {
        open: true,
        game: 'paused',
        asking: true,
        title: 'Destroy Items?',
        message: 'Items in Trash Pocket will be destroyed.',
        note: 'Cheri Berry, Choice Band',
        buttons: ['Destroy Items', 'Cancel'],
        confirmNegative: true,
        focus: ['ask-no'],
      },
      'after Escape with the Trash pocket filled'
    );
  },
};
