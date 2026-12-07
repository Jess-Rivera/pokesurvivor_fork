// End on End Run's question ends the run with no popup (#88, #103): the menu is gone and the End Run screen shows
// "EXPEDITION OVER" in Michroma. A quit offers Run Review and Return Home only, never the EVs the run holds (5 here),
// as two Neutral library buttons (#236 D1). The intro plays first (#236): a key during it skips to its end, where the
// buttons show with no focus, and the key presses and focuses nothing. The old results card stays hidden and the run
// HUD hides.
'use strict';
const { tapKey, waitFrames } = require('../lib/setup.js');
const { MENU } = require('../lib/pause-menu.js');
const { END_RUN, quitToEndRun, readEndRun } = require('../lib/end-run.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const heldEvs = await quitToEndRun(page);
    const introPlaying = !(await readEndRun(page)).fullyOpen;
    await tapKey(page, 'ArrowRight');
    await waitFrames(page, MENU.timerSlackFrames);
    const ending = await readEndRun(page);
    const after = await page.evaluate(() => ({ menuOpen: G.PauseMenu.isOpen(), askDialog: G.UI.isOpen('scr-ask') }));
    expectState(
      {
        heldEvs,
        ...after,
        introPlaying,
        skipped: ending.fullyOpen,
        open: ending.open,
        state: ending.state,
        title: ending.title,
        titleInMichroma: /Michroma|HudModule/.test(ending.titleFont),
        buttons: ending.buttons,
        intents: ending.intents,
        focus: ending.focus,
        oldResultsCard: ending.oldResultsCard,
        hudHidden: ending.hudHidden,
      },
      {
        heldEvs: END_RUN.heldEvs,
        menuOpen: false,
        askDialog: false,
        introPlaying: true,
        skipped: true,
        open: true,
        state: 'over',
        title: 'EXPEDITION OVER',
        titleInMichroma: true,
        buttons: ['Run Review', 'Return Home'],
        intents: ['glitch-neutral', 'glitch-neutral'],
        focus: null,
        oldResultsCard: false,
        hudHidden: true,
      },
      'the End Run screen after a quit, its intro skipped by a key'
    );
  },
};
