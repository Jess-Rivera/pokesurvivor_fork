// Team screen, Pokedex tab, the Moves popup's lists (G.MenuTeamDetail.movesItems, what the popup draws): over every
// species they show every move in a level-up or egg pool, never a move in none (retired, or TM-only: the TM Shop
// sells those), and every id is a real move with a name. moves/moves-popup-rows checks the drawn rows.
'use strict';
const { expectState } = require('../lib/expect.js');

const MOVE_ROW_PREFIX = 'move-'; // menu-team-detail.js MOVE_ROW

module.exports = {
  async run(page) {
    const lists = await page.evaluate((prefix) => {
      const known = new Set(G.Moves.ALL.map((move) => move.id)),
        inPool = new Set(G.DEX.flatMap((species) => G.Moves.poolFor(species))),
        shown = new Set(),
        unknown = [];
      for (const species of G.DEX)
        for (const item of G.MenuTeamDetail.movesItems(species)) {
          if (!item.startsWith(prefix)) continue; // the Close button
          const id = item.slice(prefix.length);
          if (!known.has(id) || !G.MoveInfo.name(id)) unknown.push(species.dex + ' ' + id);
          else shown.add(id);
        }
      return {
        unknown,
        missing: [...known].filter((id) => inPool.has(id) && !shown.has(id)),
        shownOutsidePools: [...shown].filter((id) => !inPool.has(id)),
      };
    }, MOVE_ROW_PREFIX);
    expectState(lists, { unknown: [], missing: [], shownOutsidePools: [] }, 'the Moves popup lists over every species');
  },
};
