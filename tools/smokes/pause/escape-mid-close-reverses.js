// Escape while the menu is closing does nothing (#233 Q4, was "turns it around" before #233): the CRT exit plays on
// and play resumes once the menu is gone. Serial: the second Escape must land inside the 0.16 s exit.
'use strict';
const { waitUntil, tapKey } = require('../lib/setup.js');
const { MENU, openMenuRun, readMenu } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  serial: true,
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await tapKey(page, 'Escape');
    const closing = await readMenu(page);
    await tapKey(page, 'Escape');
    const secondEscapeMidClose = (await readMenu(page)).closing;
    await waitUntil(page, () => !G.PauseMenu.isOpen());
    const after = await readMenu(page);
    expectState(
      { closing: closing.closing, secondEscapeMidClose, state: after.state, open: after.open },
      { closing: true, secondEscapeMidClose: true, state: 'playing', open: false },
      'Escape, then Escape again mid-close'
    );
  },
};
