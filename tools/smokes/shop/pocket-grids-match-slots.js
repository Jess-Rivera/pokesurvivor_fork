// Main Menu Shop, Character Upgrades (#149b): each pocket grid (Berry Pocket, Team Items slots) has one square per
// slot up to the cap, lit for each slot owned and dimmed for the rest.
'use strict';
const { SHOP, openUpgrades, readPockets } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openUpgrades(page, SHOP.rich);
    const pockets = await readPockets(page);
    const grid = (pocket) => ({ lit: pocket.lit, total: pocket.total });
    expectState(
      { berry: grid(pockets.berry), item: grid(pockets.item) },
      {
        berry: { lit: pockets.berry.owned, total: pockets.berry.max },
        item: { lit: pockets.item.owned, total: pockets.item.max },
      },
      'the pocket grids'
    );
  },
};
