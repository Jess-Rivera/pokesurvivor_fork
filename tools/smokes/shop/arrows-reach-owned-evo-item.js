// Main Menu Shop, Team Items (#140): with an evolution item owned, the arrows reach its owned square: from Exit up to
// the owned panel's search bar, then down and right into its squares.
'use strict';
const { SHOP, openTeamItems, setSave, useKeys, shopKey, readShop } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

const STEP_LIMIT = 8;

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich);
    const id = await page.evaluate(() => G.EvoItems.LIST[0].id);
    await setSave(page, { evoItems: { [id]: 1 } });
    await useKeys(page);
    const visits = [(await readShop(page)).cursorOn];
    visits.push(await shopKey(page, 'ArrowUp'), await shopKey(page, 'ArrowDown'));
    for (let step = 0; step < STEP_LIMIT && !visits.includes('evo-own-' + id); step++)
      visits.push(await shopKey(page, 'ArrowRight'));
    expectState(visits.includes('evo-own-' + id), true, 'the walk ' + visits.join(' > '));
  },
};
