// Team menu: Down from a slot's Level Up walks down the slot column (that slot's Favorite, then the next slot's
// Level Up) and never jumps into the Pokebox grid (Jess, 2026-11-26).
'use strict';
const { setTeam, openTeamMenu, pressAndFollow } = require('../lib/team-menu.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await setTeam(page, [1, 4]);
    await openTeamMenu(page);
    const path = [];
    for (const key of ['ArrowLeft', 'ArrowDown', 'ArrowDown']) path.push(await pressAndFollow(page, key));
    expectState(path, ['levelup-0', 'favorite-0', 'levelup-1'], 'cursor path down from slot 1 Level Up');
  },
};
