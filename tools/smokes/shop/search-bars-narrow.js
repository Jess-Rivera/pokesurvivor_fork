// Main Menu Shop, Team Items (#149c): each search bar narrows its own grid to the names holding the text; clearing it
// restores the grid, and Esc while typing hands the keys back to the Shop without closing it.
'use strict';
const { SHOP, openTeamItems, readTeamItems } = require('../lib/shop.js');
const { tapKey, waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const OWNED_ITEMS = 4;

async function searchNarrows(page, selector, listOf) {
  const before = listOf(await readTeamItems(page));
  const word = before[0].split(' ')[0].toLowerCase();
  await page.fill(selector, word);
  await waitFrames(page, 2);
  const narrowed = listOf(await readTeamItems(page));
  await page.fill(selector, '');
  await tapKey(page, 'Escape');
  const cleared = listOf(await readTeamItems(page));
  return {
    narrowed: narrowed.length > 0 && narrowed.every((name) => name.toLowerCase().includes(word)),
    allMatches: narrowed.length === before.filter((name) => name.toLowerCase().includes(word)).length,
    restored: cleared.length === before.length,
  };
}

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich, OWNED_ITEMS);
    const sale = await searchNarrows(page, '.shop-sale-search', (view) => view.cards.map((card) => card.name));
    const owned = await searchNarrows(page, '.shop-owned-search', (view) => view.owned);
    const stillOpen = await page.evaluate(() => G.UI.isOpen('scr-gacha') && !document.activeElement.closest('input'));
    const right = { narrowed: true, allMatches: true, restored: true };
    expectState({ sale, owned, stillOpen }, { sale: right, owned: right, stillOpen: true }, 'the two search bars');
  },
};
