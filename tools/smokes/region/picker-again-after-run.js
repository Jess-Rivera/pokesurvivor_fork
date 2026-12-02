// Region picker after a run: back in the Main Menu, Play opens the picker again and Esc closes it; then a second run
// starts from it.
'use strict';
const { giveTestTeam, startRunFromPicker } = require('../lib/main-menu.js');
const { tapKey, waitUntil } = require('../lib/setup.js');

module.exports = {
  async run(page) {
    await giveTestTeam(page);
    await startRunFromPicker(page);
    await page.evaluate(() => {
      window.firstPlayer = G.Game.player;
      G.Game.toUI();
      G.Flow.goMenu();
      document.querySelector('#scr-menu [data-go="play"]').click();
    });
    await waitUntil(page, () => document.getElementById('rg').classList.contains('open'));
    await tapKey(page, 'Escape');
    await waitUntil(page, () => !document.getElementById('rg').classList.contains('open'));
    await startRunFromPicker(page);
    await waitUntil(page, () => G.Game.player !== window.firstPlayer && G.Game.state === 'playing');
  },
};
