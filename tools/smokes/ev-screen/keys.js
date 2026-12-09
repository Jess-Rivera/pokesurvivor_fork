// The EV screen's keys (#104): Learn has the focus first, Esc does nothing, Move_Right moves the focus to Go Home and
// Move_Left back.
'use strict';
const { tapKey } = require('../lib/setup.js');
const { MENU } = require('../lib/pause-menu.js');
const { openEvScreen, readEvScreen } = require('../lib/ev-screen.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openEvScreen(page);
    const first = (await readEvScreen(page)).focus;
    await tapKey(page, 'Escape');
    const openAfterEscape = (await readEvScreen(page)).open;
    await tapKey(page, 'ArrowRight');
    const afterRight = (await readEvScreen(page)).focus;
    await tapKey(page, 'ArrowLeft');
    const afterLeft = (await readEvScreen(page)).focus;
    expectState(
      { first, openAfterEscape, afterRight, afterLeft },
      { first: 'Learn', openAfterEscape: true, afterRight: 'Go Home', afterLeft: 'Learn' },
      'the EV screen keys'
    );
  },
};
