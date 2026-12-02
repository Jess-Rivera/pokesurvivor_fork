// Main Menu Inventory (#149d): Esc cancels a swap: the loadout is unchanged, the cursor returns to that Swap and the
// Inventory stays open. With the mouse, a click elsewhere cancels a swap, and a click on a slot swaps.
'use strict';
const { openInventory, readInventory, keyOnCard, cardButton } = require('../lib/inventory.js');
const { tapKey, waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const { plain } = await openInventory(page, 2, []);
    await openInventory(page, 2, [plain[0], plain[1]]);
    await keyOnCard(page, plain[3], 'Enter');
    await tapKey(page, 'Escape');
    const byEscape = await readInventory(page);
    await page.click(cardButton(plain[3]) + ' button');
    await waitFrames(page, 2);
    await page.click('#scr-inventory .inv-search');
    await waitFrames(page, 2);
    const byClickElsewhere = await readInventory(page);
    await page.click(cardButton(plain[3]) + ' button');
    await waitFrames(page, 2);
    await page.click('#scr-inventory .inv-slots [data-slot="0"]');
    await waitFrames(page, 2);
    const byClickOnSlot = await readInventory(page);
    expectState(
      {
        escape: {
          open: byEscape.inventory,
          line: byEscape.swapLine,
          loadout: byEscape.loadout.slice(0, 2),
          cursorOn: byEscape.cursorOn,
        },
        clickElsewhere: { line: byClickElsewhere.swapLine, loadout: byClickElsewhere.loadout.slice(0, 2) },
        clickOnSlot: byClickOnSlot.loadout.slice(0, 2),
      },
      {
        escape: { open: true, line: '', loadout: [plain[0], plain[1]], cursorOn: 'item-' + plain[3] },
        clickElsewhere: { line: '', loadout: [plain[0], plain[1]] },
        clickOnSlot: [plain[3], plain[1]],
      },
      'cancelling and finishing a swap'
    );
  },
};
