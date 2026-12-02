// Main Menu Inventory (#149d): the search bar narrows the cards to names holding the text; clearing it restores
// every card, and Esc gives the keys back to the cursor.
'use strict';
const { openInventory, readInventory } = require('../lib/inventory.js');
const { tapKey, waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const SEARCH_LENGTH = 3;

module.exports = {
  async run(page) {
    await openInventory(page, 2, []);
    const before = await readInventory(page);
    const text = before.cards[0].name.slice(0, SEARCH_LENGTH).toLowerCase();
    await page.fill('#scr-inventory .inv-search', text);
    await waitFrames(page, 2);
    const narrowed = (await readInventory(page)).cards;
    await page.fill('#scr-inventory .inv-search', '');
    await tapKey(page, 'Escape');
    const restored = await readInventory(page);
    expectState(
      {
        some: narrowed.length > 0,
        allMatch: narrowed.every((card) => card.name.toLowerCase().includes(text)),
        matchesAll: narrowed.length === before.cards.filter((card) => card.name.toLowerCase().includes(text)).length,
        restored: restored.cards.length,
        open: restored.inventory,
      },
      { some: true, allMatch: true, matchesAll: true, restored: before.cards.length, open: true },
      'the search "' + text + '"'
    );
  },
};
