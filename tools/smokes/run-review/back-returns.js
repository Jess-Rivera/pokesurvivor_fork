// Run Review goes back to the End Run screen (#92) by Esc, by Enter on Back and by a click on Back, leaving review each
// time; End Run then shows as it was (Run Review and Return Home), at once with no intro and Run Review focused (#236).
'use strict';
const { tapKey, waitUntil } = require('../lib/setup.js');
const { MENU, menuButton } = require('../lib/pause-menu.js');
const { quitToEndRun, openRunReview, readEndRun } = require('../lib/end-run.js');
const { expectState } = require('../lib/expect.js');

const WAYS_BACK = {
  Esc: (page) => tapKey(page, 'Escape'),
  'Enter on Back': (page) => tapKey(page, 'Enter'),
  'a click on Back': (page) => page.click(menuButton('back')),
};

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await quitToEndRun(page);
    const seen = {},
      expected = {};
    for (const [how, goBack] of Object.entries(WAYS_BACK)) {
      await openRunReview(page);
      await goBack(page);
      await waitUntil(page, () => !G.PauseMenu.isOpen());
      const ending = await readEndRun(page);
      seen[how] = {
        endRun: ending.open,
        fullyOpen: ending.fullyOpen,
        focus: ending.focus,
        reviewing: ending.reviewing,
      };
      expected[how] = { endRun: true, fullyOpen: true, focus: 'Run Review', reviewing: false };
    }
    expectState(
      { ...seen, buttons: (await readEndRun(page)).buttons },
      { ...expected, buttons: ['Run Review', 'Return Home'] },
      'each way back from Run Review'
    );
  },
};
