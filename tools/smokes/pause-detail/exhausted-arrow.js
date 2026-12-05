// A team copy at 85% fatigue shows the down arrow (#139 8c part 3, F9) on the HUD's active portrait and its roster
// circle (#218), and in the pause menu on its team card and the detail portrait; no other portrait has one.
'use strict';
const { pollUntil, openPauseMenu } = require('../lib/setup.js');
const { MENU, startMenuRun } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await startMenuRun(page, { exhaustedLead: true });
    const readHud = () =>
      page.evaluate(() => {
        const arrowIn = (element) => !!element && !!element.querySelector('.portrait-exhausted');
        return {
          active: arrowIn(document.querySelector('.hud-portrait')),
          roster: [...document.querySelectorAll('.hud-roster .hud-roster-face')].map(arrowIn),
        };
      });
    const hud = await pollUntil(page, readHud, (read) => read.roster.length === 3, 'the HUD roster drawn');
    await openPauseMenu(page);
    const menu = await page.evaluate(() => {
      const arrowIn = (element) => !!element && !!element.querySelector('.portrait-exhausted');
      return {
        cards: [...document.querySelectorAll('.pm-team-card')].map(arrowIn),
        detail: arrowIn(document.querySelector('.pm-detail-portrait')),
      };
    });
    expectState(
      { hud, menu },
      { hud: { active: true, roster: [true, false, false] }, menu: { cards: [true, false, false], detail: true } },
      'the down arrows'
    );
  },
};
