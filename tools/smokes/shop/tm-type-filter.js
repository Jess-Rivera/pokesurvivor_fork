// Main Menu Shop, TMs (#149f): the Pokemon filter takes several choices at once: Fire and Water together show only
// Pokemon of either type, both kinds present; Esc closes the list, not the Shop.
'use strict';
const { openTms } = require('../lib/shop-tms.js');
const { tapKey, waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const TYPES = ['fire', 'water'];

module.exports = {
  async run(page) {
    await openTms(page);
    await page.click('.shop-tms-finder .shop-dropdown');
    for (const type of TYPES) {
      await page.click('.shop-dropdown-choice[data-choice="type:' + type + '"]');
      await waitFrames(page, 2);
    }
    await tapKey(page, 'Escape');
    const filtered = await page.evaluate((types) => {
      const typesOf = (element) => G.DEX_BY[G.Copies.get(G.DB.save, element.dataset.uid).speciesID].types;
      const cells = [...document.querySelectorAll('.shop-tms-box-grid .shop-tms-face-cell')];
      return {
        some: cells.length > 0,
        eitherType: cells.every((element) => types.some((type) => typesOf(element).includes(type))),
        bothPresent: types.every((type) => cells.some((element) => typesOf(element).includes(type))),
        listOpen: !!document.querySelector('.shop-dropdown-choice'),
        shopOpen: G.UI.isOpen('scr-gacha'),
      };
    }, TYPES);
    expectState(
      filtered,
      { some: true, eitherType: true, bothPresent: true, listOpen: false, shopOpen: true },
      'the Fire and Water filter'
    );
  },
};
