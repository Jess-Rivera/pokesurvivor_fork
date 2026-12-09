// Leaving (#222): a gym win opens the screen; Later closes it and keeps the bond; it stays shut, also when a Pokemon
// could bond; B opens it again and Esc closes it without opening the pause menu.
'use strict';
const { startBondRun, winGym, waitForBondScreen, waitForRun, clickItem, readBond } = require('../lib/bond.js');
const { tapKey, waitFrames, readPauseView } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const FRAMES_TO_STAY_SHUT = 20;
const PLAYING = { state: 'playing', pauseMenuOpen: false, anyScreenShowing: false };

module.exports = {
  async run(page) {
    await startBondRun(page);
    await waitFrames(page, FRAMES_TO_STAY_SHUT);
    expectState(await readPauseView(page), PLAYING, 'a held bond with no gym win');
    await winGym(page);
    await waitForBondScreen(page);
    await clickItem(page, 'back');
    await waitForRun(page);
    await waitFrames(page, FRAMES_TO_STAY_SHUT);
    expectState(await readPauseView(page), PLAYING, 'after Later');
    await tapKey(page, 'b');
    await waitForBondScreen(page);
    await tapKey(page, 'Escape');
    await waitForRun(page);
    await waitFrames(page, FRAMES_TO_STAY_SHUT);
    expectState(await readPauseView(page), PLAYING, 'after Esc');
    expectState((await readBond(page)).bonds, 1, 'the bond kept');
  },
};
