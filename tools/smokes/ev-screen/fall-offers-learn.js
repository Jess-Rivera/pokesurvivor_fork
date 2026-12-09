// A fall with EVs banked (#103): End Run offers Run Review and Learn from the Loss. After the intro no button has the
// focus (#236); the first Move_Right focuses Learn from the Loss, and Enter opens the EV screen with the old EV screen
// gone. The run's three members (slots 0, 1 and 3) each hold a copy to give EVs to.
'use strict';
const { tapKey, waitUntil } = require('../lib/setup.js');
const { MENU } = require('../lib/pause-menu.js');
const { faintTeamToEndRun, waitEndRunSettled, readEndRun } = require('../lib/end-run.js');
const { startEvRun, readEvScreen } = require('../lib/ev-screen.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const uids = await startEvRun(page);
    await faintTeamToEndRun(page);
    await waitEndRunSettled(page);
    const ending = await readEndRun(page);
    await tapKey(page, 'ArrowRight');
    const focusAfterRight = (await readEndRun(page)).focus;
    await tapKey(page, 'Enter');
    await waitUntil(page, () => G.EvScreen.isOpen());
    const screen = await readEvScreen(page);
    expectState(
      {
        copySlots: Object.keys(uids),
        buttons: ending.buttons,
        focusAtStart: ending.focus,
        focusAfterRight,
        evScreen: { open: screen.open, endRun: screen.endRun, oldScreen: screen.oldScreen },
      },
      {
        copySlots: ['0', '1', '3'],
        buttons: ['Run Review', 'Learn from the Loss'],
        focusAtStart: null,
        focusAfterRight: 'Learn from the Loss',
        evScreen: { open: true, endRun: false, oldScreen: false },
      },
      'a fall with EVs'
    );
  },
};
