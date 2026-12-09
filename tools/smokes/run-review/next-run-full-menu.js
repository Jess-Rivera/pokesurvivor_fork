// After Run Review and Return Home, the next run's pause menu is the full one again (#92): not reviewing, Resume, End
// Run and Settings, the three pockets, drop places for items, and no Morale panel (#236 D6).
'use strict';
const { tapKey, waitUntil, startTestRun, openPauseMenu } = require('../lib/setup.js');
const { MENU, readMenu } = require('../lib/pause-menu.js');
const { quitToEndRun, openRunReview, pressEndRunButton } = require('../lib/end-run.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await quitToEndRun(page);
    await openRunReview(page);
    await tapKey(page, 'Escape');
    await waitUntil(page, () => G.EndRun.isOpen() && !G.PauseMenu.isOpen());
    await pressEndRunButton(page, 'home');
    await waitUntil(page, () => G.Game.state === 'ui');
    await startTestRun(page, { team: [...MENU.team] });
    await openPauseMenu(page);
    const menu = await readMenu(page);
    const full = await page.evaluate(() => ({
      reviewing: G.PauseMenu.isReviewing(),
      inventory: ['berries', 'teamItems', 'trash'].every((panel) =>
        document.querySelector('[data-crt="' + panel + '"]')
      ),
      hasDropPlaces: document.querySelectorAll('.pause-menu [data-drop]').length > 0,
      morale: !!document.querySelector('.pause-menu [data-crt="morale"]'),
    }));
    expectState(
      { ...full, buttons: menu.buttons },
      {
        reviewing: false,
        inventory: true,
        hasDropPlaces: true,
        morale: false,
        buttons: ['Resume', 'End Run', 'Settings'],
      },
      "the next run's pause menu"
    );
  },
};
