// End Run's Run Review reopens the pause menu read-only over the hidden results (#92, PAUSE-MENU section 7; the new
// layout since #233, D12): the button panel holds one button, Back, focused; Run Info shows the run, the roster, the
// detail panel and the held item square show; no berry, team items or Trash pocket, and nothing accepts an item; a
// move tooltip shows from the shared layer. End Run gets there by keys (#236): no focus after the intro, Move_Left
// focuses Run Review and Enter presses it.
// #236 D3 to D5 (F14 for a quit): the Morale panel sits below the run stats and shows the shown Pokemon's friendship
// and fatigue before and after the run, equal to the save before and after the run end; E, Q and a roster click change
// it with the shown Pokemon (here E, E, Q, then a click), and a member with no copy shows the dash.
'use strict';
const { tapKey, waitUntil, isPauseMenuSettled } = require('../lib/setup.js');
const { MENU, openMenuRun, readMenu } = require('../lib/pause-menu.js');
const {
  MORALE,
  endRunByQuit,
  waitEndRunSettled,
  readEndRun,
  giveMoraleCopies,
  readSavedMorale,
  readMorale,
  checkShownMorale,
} = require('../lib/end-run.js');
const { hoverTooltip, tooltipProblems } = require('../lib/tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    const uids = await giveMoraleCopies(page);
    const savedBefore = await readSavedMorale(page, uids);
    await endRunByQuit(page);
    await waitEndRunSettled(page);
    const focusAtStart = (await readEndRun(page)).focus;
    await tapKey(page, 'ArrowLeft');
    const focusAfterLeft = (await readEndRun(page)).focus;
    await tapKey(page, 'Enter');
    await waitUntil(page, isPauseMenuSettled);
    const savedAfter = await readSavedMorale(page, uids);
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
    const panel = await readMorale(page);
    const moraleChecks = [await checkShownMorale(page, savedBefore, savedAfter)];
    const tip = await hoverTooltip(page, '.pm-move');
    await tapKey(page, 'e');
    const shownAfterRight = await page.evaluate(() => G.PausePokemon.shownSlot());
    moraleChecks.push(await checkShownMorale(page, savedBefore, savedAfter));
    await tapKey(page, 'e');
    moraleChecks.push(await checkShownMorale(page, savedBefore, savedAfter));
    await tapKey(page, 'q');
    moraleChecks.push(await checkShownMorale(page, savedBefore, savedAfter));
    await page.click('.pause-menu .pm-roster-face[data-slot="0"]');
    moraleChecks.push(await checkShownMorale(page, savedBefore, savedAfter));
    expectState(
      {
        focusAtStart,
        focusAfterLeft,
        ...review,
        buttons: menu.buttons,
        focus: menu.focus,
        moveTooltipProblems: tooltipProblems(tip),
        shownAfterRight,
        moraleTitle: panel && panel.title,
        moraleBelowRunStats: panel && panel.belowRunStats,
        moraleSlots: moraleChecks.map((check) => check.seen && check.seen.slot),
        morale: moraleChecks.map((check) => check.seen),
      },
      {
        focusAtStart: null,
        focusAfterLeft: 'Run Review',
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
        moraleTitle: 'Morale',
        moraleBelowRunStats: true,
        moraleSlots: [0, 1, MORALE.noCopySlot, 1, 0],
        morale: moraleChecks.map((check) => check.expected),
      },
      'Run Review'
    );
  },
};
