// The Team menu's sell prompt is one standing toast that ending the sell mode closes (#209 Part H: closeToast in place
// of the 1 ms toast that used to blank it): Sell Pokemon shows the prompt; Sell Pokemon again ends the mode and the
// prompt no longer shows. The prompt's words are read off the toast, not copied.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { readToasts, newestToastText } = require('../lib/toast.js');

const SELL_BUTTON = '#scr-roster [data-cursor-id="sell"] button';

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await setTeam(page, [MENU.team[0]]);
    await openTeamMenu(page);
    await page.click(SELL_BUTTON);
    const prompt = await newestToastText(page);
    expectState({ promptShown: !!prompt }, { promptShown: true }, 'a toast after Sell Pokemon');
    await page.click(SELL_BUTTON);
    const stillShown = (await readToasts(page)).filter((toast) => toast.text === prompt).length;
    expectState(stillShown, 0, 'sell prompts shown after the mode ended ("' + prompt + '")');
  },
};
