// Main Menu (#262): Friends and Leaderboard stay in the menu, and each press only raises the notice that a guest
// needs an account for them. The menu stays open.
'use strict';
const { openMainMenu } = require('../lib/main-menu.js');
const { expectState } = require('../lib/expect.js');

const GUEST_NOTICE = 'Create an account to play with friends and appear on the leaderboard.';

module.exports = {
  async run(page) {
    await openMainMenu(page);
    for (const row of ['friends', 'rank']) {
      const shown = await page.evaluate((id) => {
        const raised = [],
          realToast = G.UI.toast;
        G.UI.toast = (text) => raised.push(text);
        document.querySelector(`#scr-menu [data-go="${id}"]`).click();
        G.UI.toast = realToast;
        return { raised, menuOpen: G.UI.isOpen('scr-menu') };
      }, row);
      expectState(shown, { raised: [GUEST_NOTICE], menuOpen: true }, 'a press on ' + row);
    }
  },
};
