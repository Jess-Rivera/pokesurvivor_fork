// End Run's Run Review reopens the pause menu read-only over the hidden results (#92, PAUSE-MENU section 7; the new
// layout since #233, D12): the button panel holds one button, Back, focused; Run Info shows the run, the roster, the
// detail panel and the held item square show; no berry, team items or Trash pocket, and nothing accepts an item; a
// move tooltip shows from the shared layer; E shows the next Pokemon.
'use strict';
const { tapKey } = require('../lib/setup.js');
const { MENU, readMenu } = require('../lib/pause-menu.js');
const { quitToEndRun, openRunReview } = require('../lib/end-run.js');
const { hoverTooltip, tooltipProblems } = require('../lib/tooltip-checks.js');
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
      pockets: ['berries', 'teamItems', 'trash'].filter((panel) =>
        document.querySelector('[data-crt="' + panel + '"]')
      ),
      heldItem: !!document.querySelector('[data-crt="heldItem"] .pm-held'),
      runInfoRows: document.querySelectorAll('[data-crt="runInfo"] .pm-info-row').length > 0,
      detail: !!document.querySelector('.pm-detail'),
      rosterFaces: document.querySelectorAll('.pm-roster-face:not(.is-empty)').length,
      dropPlaces: document.querySelectorAll('.pause-menu [data-drop]').length,
      shownSlot: G.PausePokemon.shownSlot(),
    }));
    const tip = await hoverTooltip(page, '.pm-move');
    await tapKey(page, 'e');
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
        pockets: [],
        heldItem: true,
        runInfoRows: true,
        detail: true,
        rosterFaces: 3,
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
