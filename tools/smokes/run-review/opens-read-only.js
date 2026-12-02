// End Run's Run Review reopens the pause menu read-only over the hidden results (#92, PAUSE-MENU section 7): the ball
// holds one button, Back, focused; Run Info shows the run, the detail and team panels show, there is no Run Inventory
// and nothing accepts an item; a move tooltip shows from the shared layer; Move_Right shows the next Pokemon.
'use strict';
const { tapKey } = require('../lib/setup.js');
const { MENU, readMenu } = require('../lib/pause-menu.js');
const { quitToEndRun, openRunReview } = require('../lib/end-run.js');
const { hoverTooltip, tooltipProblems } = require('../../smoke-tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await quitToEndRun(page);
    await openRunReview(page);
    const menu = await readMenu(page);
    const review = await page.evaluate(() => ({
      reviewing: G.PauseMenu.isReviewing(),
      resultsShown: G.EndRun.isOpen() || G.UI.isOpen('scr-over'),
      oldTeamSheet: G.UI.isOpen('scr-team'),
      inventory: !!document.querySelector('.pm-panel-inventory .pm-inventory'),
      runInfoRows: document.querySelectorAll('.pm-panel-info .pm-info-row').length > 0,
      detail: !!document.querySelector('.pm-detail'),
      teamCards: document.querySelectorAll('.pm-team-card').length,
      dropPlaces: document.querySelectorAll('.pause-menu [data-drop]').length,
      shownSlot: G.PausePokemon.shownSlot(),
    }));
    const tip = await hoverTooltip(page, '.pm-move');
    await tapKey(page, 'ArrowRight');
    const shownAfterRight = await page.evaluate(() => G.PausePokemon.shownSlot());
    expectState(
      {
        ...review,
        buttons: menu.buttons,
        focus: menu.focus,
        moveTooltipProblems: tooltipProblems(tip),
        shownAfterRight,
      },
      {
        reviewing: true,
        resultsShown: false,
        oldTeamSheet: false,
        inventory: false,
        runInfoRows: true,
        detail: true,
        teamCards: 3,
        dropPlaces: 0,
        shownSlot: 0,
        buttons: ['Back'],
        focus: 'Back',
        moveTooltipProblems: [],
        shownAfterRight: 1,
      },
      'Run Review'
    );
  },
};
