// Escape while the menu is closing turns it around (#88, PAUSE-MENU section 1): it opens again from where it was and
// the game never leaves pause. Serial: the second Escape must land inside the 0.16 s closing.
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
    await waitUntil(page, () => G.PauseMenu.isFullyOpen());
    const after = await readMenu(page);
    expectState(
      { closing: closing.closing, state: after.state, fullyOpen: after.fullyOpen },
      { closing: true, state: 'paused', fullyOpen: true },
      'Escape, then Escape again mid-close'
    );
  },
};
