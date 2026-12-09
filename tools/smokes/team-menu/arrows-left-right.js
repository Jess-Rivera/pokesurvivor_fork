// Team menu arrow keys, left to right (Jess, 2026-11-26): the slot's own buttons, then the slot, then the Pokebox grid.
// From slot 1: Left lands on its Level Up, Right goes back to the slot, Right again enters the grid on its first cell,
// and Left from there comes back to slot 1.
'use strict';
const { setTeam, openTeamMenu, cursorAt, pressAndFollow } = require('../lib/team-menu.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await setTeam(page, [1, 4]);
    await openTeamMenu(page);
    const firstGridCell = await page.$eval('#scr-roster .tm-cell[data-cursor-id]', (cell) => cell.dataset.cursorId);
    const path = [await cursorAt(page)];
    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowRight', 'ArrowLeft'])
      path.push(await pressAndFollow(page, key));
    expectState(path, ['slot-0', 'levelup-0', 'slot-0', firstGridCell, 'slot-0'], 'cursor path from slot 1');
  },
};
