// Region picker: Enter on the region card starts the run, and the picker closes.
'use strict';
const { openMainMenu, cursorToPlay, isPickerOpen, giveTestTeam } = require('../lib/main-menu.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await giveTestTeam(page);
    await openMainMenu(page);
    await cursorToPlay(page);
    await tapKey(page, 'Enter');
    await waitUntil(page, () => document.getElementById('rg').classList.contains('open'));
    await tapKey(page, 'Enter');
    await waitUntil(page, () => G.Game.player && G.Game.state === 'playing');
    expectState(await isPickerOpen(page), false, 'the picker once the run starts');
  },
};
