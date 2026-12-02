// A click on Resume closes the pause menu and play resumes (#88).
'use strict';
const { waitUntil } = require('../lib/setup.js');
const { MENU, openMenuRun, readMenu } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await page.click('.pm-button[data-action="resume"]');
    await waitUntil(page, () => !G.PauseMenu.isOpen());
    const menu = await readMenu(page);
    expectState({ state: menu.state, open: menu.open }, { state: 'playing', open: false }, 'after Resume');
  },
};
