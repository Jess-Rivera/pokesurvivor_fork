// Another screen opening and closing tooltips (the catch screen, #136) leaves the pause menu's tooltips working: before
// the page had one tooltip layer, closing a catch left the menu with none (Jess, 2026-11-16). The catch ends on one
// miss: a Timid Pokemon allows one, so it runs off and the screen closes.
'use strict';
const { waitUntil } = require('../lib/setup.js');
const { MENU, openMenuRun, reopenPauseMenu, showStatHex } = require('../lib/pause-menu.js');
const { hoverTooltip, tooltipProblems } = require('../lib/tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

const CATCH_CLOSE_LIMIT_MS = 8000;
const MISSING_ROLL = 0.9999; // Math.random for the throw: past every catch chance

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await showStatHex(page); // the hex's choice holds through the reopen below
    const catchOpened = await page.evaluate((missingRoll) => {
      G.PauseMenu.hideNow();
      const timid = G.SpeciesTraits.NATURES.findIndex((nature) => nature[0] === 'timid') + 1;
      const session = G.Catch.begin({ outcome: 'won', dex: 16, name: 'Pidgey', nature: timid, natureName: 'Timid' });
      if (!session) return false;
      G.CatchUI.open(session, () => {});
      const realRandom = Math.random;
      Math.random = () => missingRoll;
      G.CatchUI.throwNow();
      Math.random = realRandom;
      return true;
    }, MISSING_ROLL);
    await waitUntil(page, () => !G.UI.isOpen('scr-catch'), undefined, CATCH_CLOSE_LIMIT_MS);
    await reopenPauseMenu(page);
    const tip = await hoverTooltip(page, '.pm-hex-label[data-stat="HP"]');
    expectState(
      { catchOpened, problems: tooltipProblems(tip) },
      { catchOpened: true, problems: [] },
      'a menu tooltip after the catch screen'
    );
  },
};
