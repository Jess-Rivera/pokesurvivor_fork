// Onboarding: after signing in, a save that already has a partner goes to the Main Menu and skips the starter pick.
'use strict';
const { setTeam } = require('../lib/team-menu.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const PARTNER_DEX = 7;

module.exports = {
  async run(page) {
    await setTeam(page, [PARTNER_DEX]);
    await page.evaluate(() => G.Flow.afterLogin());
    await waitUntil(page, () => G.UI.isOpen('scr-menu'));
    const startersShown = await page.evaluate(
      () => !document.getElementById('scr-starters').classList.contains('hidden')
    );
    expectState(startersShown, false, 'the starter pick for a save with a partner');
  },
};
