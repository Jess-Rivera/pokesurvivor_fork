// Main Menu Shop, Team Items (#149c): the sale cards plus the owned items cover every team item, the owned grid shows
// exactly the save's unlocks, 4 across, with dimmed empties filling whole rows.
'use strict';
const { SHOP, openTeamItems, readTeamItems } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

const OWNED_ITEMS = 2;
const GRID_COLUMNS = 4;

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich, OWNED_ITEMS);
    const items = await readTeamItems(page);
    expectState(
      {
        covered: items.cards.length + items.owned.length,
        owned: items.owned.length,
        columns: items.columns,
        wholeRows: items.squares % GRID_COLUMNS,
        dimmed: items.dimmed,
      },
      {
        covered: items.total,
        owned: items.ownedInSave,
        columns: GRID_COLUMNS,
        wholeRows: 0,
        dimmed: items.squares - items.owned.length - items.ownedEvo,
      },
      'the Team Items pane'
    );
  },
};
