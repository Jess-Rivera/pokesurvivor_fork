// End on End Run's question ends the run with no popup (#88, #103): the menu is gone and the End Run screen shows
// "EXPEDITION OVER" in Michroma. A quit offers Run Review and Return Home only, never the EVs the run holds (5 here);
// Run Review has the focus first, the old results card stays hidden and the run HUD hides.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { END_RUN, quitToEndRun, readEndRun } = require('../lib/end-run.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const heldEvs = await quitToEndRun(page);
    const ending = await readEndRun(page);
    const after = await page.evaluate(() => ({ menuOpen: G.PauseMenu.isOpen(), askDialog: G.UI.isOpen('scr-ask') }));
    expectState(
      {
        heldEvs,
        ...after,
        state: ending.state,
        title: ending.title,
        titleInMichroma: /Michroma|HudModule/.test(ending.titleFont),
        buttons: ending.buttons,
        focus: ending.focus,
        oldResultsCard: ending.oldResultsCard,
        hudHidden: ending.hudHidden,
      },
      {
        heldEvs: END_RUN.heldEvs,
        menuOpen: false,
        askDialog: false,
        state: 'over',
        title: 'EXPEDITION OVER',
        titleInMichroma: true,
        buttons: ['Run Review', 'Return Home'],
        focus: 'Run Review',
        oldResultsCard: false,
        hudHidden: true,
      },
      'the End Run screen after a quit'
    );
  },
};
