// Main Menu (#153, decision 2026-11-17-one-menu-key-set): the movement keys move the row cursor as the arrows do.
'use strict';
const { openMainMenu, readMenuRow, pressMenuKey, movementLetters } = require('../lib/main-menu.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openMainMenu(page);
    const [upLetter, downLetter] = await movementLetters(page, ['move_up', 'move_down']);
    const start = await readMenuRow(page);
    const byArrow = await pressMenuKey(page, 'ArrowDown');
    const backByLetter = await pressMenuKey(page, upLetter);
    const byLetter = await pressMenuKey(page, downLetter);
    expectState(
      { moved: byArrow !== start, backByLetter, byLetter },
      { moved: true, backByLetter: start, byLetter: byArrow },
      'the lit row (' + [start, byArrow, backByLetter, byLetter].join(' > ') + ')'
    );
  },
};
