// Main Menu (#206, decision 2026-12-01-206-main-menu-keys-match-the-other-menus): the rows stop at the top and the
// bottom, with no wrap.
'use strict';
const { MAIN_MENU, openMainMenu, readMenuRow, pressMenuKey, cursorToPlay } = require('../lib/main-menu.js');
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openMainMenu(page);
    await cursorToPlay(page);
    const upFromPlay = await pressMenuKey(page, 'ArrowUp');
    for (let step = 0; step < MAIN_MENU.rowLimit && (await readMenuRow(page)) !== MAIN_MENU.lastRow; step++)
      await tapKey(page, 'ArrowDown');
    const downFromLast = await pressMenuKey(page, 'ArrowDown');
    expectState(
      { upFromPlay, downFromLast },
      { upFromPlay: MAIN_MENU.firstRow, downFromLast: MAIN_MENU.lastRow },
      'the lit row past each edge'
    );
  },
};
