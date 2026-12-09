// Go Home on the EV screen always asks "Discard all EVs and return?" (#104), even with EVs given: Cancel stays on the
// screen, Yes goes home and saves nothing (every copy keeps 0 EVs).
'use strict';
const { waitUntil } = require('../lib/setup.js');
const { MENU } = require('../lib/pause-menu.js');
const { openEvScreen, readEvScreen, evStep, readSavedEvs, pressAndWaitForAsk } = require('../lib/ev-screen.js');
const { expectState } = require('../lib/expect.js');

const HP = 0;
const BANK = [4, 0, 0, 0, 0, 0];

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const uids = await openEvScreen(page, BANK, {});
    await page.click(evStep(HP, 0, 1));
    const given = (await readEvScreen(page)).cells['0:0'].add;
    await pressAndWaitForAsk(page, 'gohome');
    const askText = (await readEvScreen(page)).askText;
    await page.click('#ask-no');
    await waitUntil(page, () => !G.UI.isOpen('scr-ask'));
    const afterCancel = (await readEvScreen(page)).open;
    await pressAndWaitForAsk(page, 'gohome');
    await page.click('#ask-ok');
    await waitUntil(page, () => !G.EvScreen.isOpen());
    expectState(
      {
        given,
        askText,
        afterCancel,
        state: await page.evaluate(() => G.Game.state),
        saved: await readSavedEvs(page, uids),
      },
      {
        given: '+1',
        askText: 'Discard all EVs and return?',
        afterCancel: true,
        state: 'ui',
        saved: { 0: '0 0 0 0 0 0', 1: '0 0 0 0 0 0', 3: '0 0 0 0 0 0' },
      },
      'Go Home'
    );
  },
};
