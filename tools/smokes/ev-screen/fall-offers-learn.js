// A fall with EVs banked (#103): End Run offers Run Review and Learn from the Loss, and Learn opens the EV screen with
// the old EV screen gone. The run's three members (slots 0, 1 and 3) each hold a copy to give EVs to.
'use strict';
const { waitUntil } = require('../lib/setup.js');
const { MENU } = require('../lib/pause-menu.js');
const { faintTeamToEndRun, readEndRun } = require('../lib/end-run.js');
const { startEvRun, readEvScreen } = require('../lib/ev-screen.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const uids = await startEvRun(page);
    await faintTeamToEndRun(page);
    const ending = await readEndRun(page);
    await page.click('.end-run .pm-button[data-action="learn"]');
    await waitUntil(page, () => G.EvScreen.isOpen());
    const screen = await readEvScreen(page);
    expectState(
      {
        copySlots: Object.keys(uids),
        buttons: ending.buttons,
        evScreen: { open: screen.open, endRun: screen.endRun, oldScreen: screen.oldScreen },
      },
      {
        copySlots: ['0', '1', '3'],
        buttons: ['Run Review', 'Learn from the Loss'],
        evScreen: { open: true, endRun: false, oldScreen: false },
      },
      'a fall with EVs'
    );
  },
};
