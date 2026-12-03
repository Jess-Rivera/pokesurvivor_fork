// Learn with EVs still to give asks first (#104): with 2 HP given of the 10 banked, it asks "8 EVs ...", and Cancel
// stays on the screen with what was given.
'use strict';
const { waitUntil } = require('../lib/setup.js');
const { MENU } = require('../lib/pause-menu.js');
const { openEvScreen, readEvScreen, evStep, pressAndWaitForAsk } = require('../lib/ev-screen.js');
const { expectState } = require('../lib/expect.js');

const HP = 0;

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openEvScreen(page);
    await page.click(evStep(HP, 0, 1));
    await page.click(evStep(HP, 0, 1));
    await pressAndWaitForAsk(page, 'learn');
    const asked = await readEvScreen(page);
    await page.click('#ask-no');
    await waitUntil(page, () => !G.UI.isOpen('scr-ask'));
    const cancelled = await readEvScreen(page);
    expectState(
      {
        asked: { open: asked.open, textStart: asked.askText.split(' ').slice(0, 2).join(' ') },
        cancelled: { ask: cancelled.ask, open: cancelled.open, add: cancelled.cells['0:0'].add },
      },
      { asked: { open: true, textStart: '8 EVs' }, cancelled: { ask: false, open: true, add: '+2' } },
      'Learn with EVs left (' + asked.askText + ')'
    );
  },
};
