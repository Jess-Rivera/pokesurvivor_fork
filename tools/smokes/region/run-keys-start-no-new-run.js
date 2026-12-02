// A run started from the region picker: Space dodges and starts no new run, and Enter starts no new run either (the
// menu keys that started it do not reach the picker again).
'use strict';
const { giveTestTeam, startRunFromPicker } = require('../lib/main-menu.js');
const { tapKey, waitUntil, waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const SETTLE_FRAMES = 10;

module.exports = {
  async run(page) {
    await giveTestTeam(page);
    await startRunFromPicker(page);
    await page.evaluate(() => {
      window.firstPlayer = G.Game.player;
      G.Game.player.invuln = 1e9;
    });
    await tapKey(page, 'Space');
    await waitUntil(page, () => G.Game.player.dodges.cd.some((cooldown) => cooldown > 0));
    await tapKey(page, 'Enter');
    await waitFrames(page, SETTLE_FRAMES);
    const view = await page.evaluate(() => ({
      sameRun: window.firstPlayer === G.Game.player,
      state: G.Game.state,
      pickerOpen: document.getElementById('rg').classList.contains('open'),
    }));
    expectState(view, { sameRun: true, state: 'playing', pickerOpen: false }, 'the run after Space and Enter');
  },
};
