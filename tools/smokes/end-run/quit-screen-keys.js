// The End Run screen's keys (#103, #236). A click on a button during the intro only skips the intro (it presses
// nothing, the screen stays with no focus). With no focus, the first Enter focuses Run Review and presses nothing.
// Then Move_Right moves the focus to Return Home and Move_Left back, Esc does nothing, and Enter on Return Home goes
// back to the main menu.
'use strict';
const { tapKey, waitUntil, waitFrames } = require('../lib/setup.js');
const { MENU } = require('../lib/pause-menu.js');
const { quitToEndRun, readEndRun, endRunButton } = require('../lib/end-run.js');
const { expectState } = require('../lib/expect.js');

const pick = ({ open, fullyOpen, focus, reviewing }) => ({ open, fullyOpen, focus, reviewing });

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await quitToEndRun(page);
    await page.click(endRunButton('review'));
    await waitFrames(page, MENU.timerSlackFrames);
    const afterIntroClick = pick(await readEndRun(page));
    await tapKey(page, 'Enter');
    const afterFirstEnter = pick(await readEndRun(page));
    await tapKey(page, 'ArrowRight');
    const afterRight = (await readEndRun(page)).focus;
    await tapKey(page, 'ArrowLeft');
    const afterLeft = (await readEndRun(page)).focus;
    await tapKey(page, 'Escape');
    const afterEscape = (await readEndRun(page)).open;
    await tapKey(page, 'ArrowRight');
    await tapKey(page, 'Enter');
    await waitUntil(page, () => !G.EndRun.isOpen());
    const home = await readEndRun(page);
    expectState(
      {
        afterIntroClick,
        afterFirstEnter,
        afterRight,
        afterLeft,
        afterEscape,
        home: { open: home.open, state: home.state },
      },
      {
        afterIntroClick: { open: true, fullyOpen: true, focus: null, reviewing: false },
        afterFirstEnter: { open: true, fullyOpen: true, focus: 'Run Review', reviewing: false },
        afterRight: 'Return Home',
        afterLeft: 'Run Review',
        afterEscape: true,
        home: { open: false, state: 'ui' },
      },
      'the End Run keys'
    );
  },
};
