// The End Run screen's keys (#103): Esc does nothing, Move_Right moves the focus to Return Home and Move_Left back,
// and Enter on Return Home goes back to the main menu.
'use strict';
const { tapKey, waitUntil } = require('../lib/setup.js');
const { MENU } = require('../lib/pause-menu.js');
const { quitToEndRun, readEndRun } = require('../lib/end-run.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await quitToEndRun(page);
    await tapKey(page, 'Escape');
    const afterEscape = (await readEndRun(page)).open;
    await tapKey(page, 'ArrowRight');
    const afterRight = (await readEndRun(page)).focus;
    await tapKey(page, 'ArrowLeft');
    const afterLeft = (await readEndRun(page)).focus;
    await tapKey(page, 'ArrowRight');
    await tapKey(page, 'Enter');
    await waitUntil(page, () => !G.EndRun.isOpen());
    const home = await readEndRun(page);
    expectState(
      { afterEscape, afterRight, afterLeft, home: { open: home.open, state: home.state } },
      { afterEscape: true, afterRight: 'Return Home', afterLeft: 'Run Review', home: { open: false, state: 'ui' } },
      'the End Run keys'
    );
  },
};
