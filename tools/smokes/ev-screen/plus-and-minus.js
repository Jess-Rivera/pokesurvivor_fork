// Giving EVs on the EV screen (#104): + keeps the white 250, shows a yellow +1, takes 1 from what is left, counts in
// x / 510 and wakes -; + greys once the cell reaches 252; Shift-click gives 10, cut to the 3 HP left, after which every
// HP + greys; - takes one back.
'use strict';
const { waitFrames } = require('../lib/setup.js');
const { MENU } = require('../lib/pause-menu.js');
const { openEvScreen, readEvScreen, evStep } = require('../lib/ev-screen.js');
const { expectState } = require('../lib/expect.js');

const HP = 0;

async function pressStep(page, selector, options) {
  await page.click(selector, options);
  await waitFrames(page, MENU.settledFrames);
  return readEvScreen(page);
}

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openEvScreen(page);
    const once = await pressStep(page, evStep(HP, 0, 1));
    const twice = await pressStep(page, evStep(HP, 0, 1));
    const shifted = await pressStep(page, evStep(HP, 1, 1), { modifiers: ['Shift'] });
    const takenBack = await pressStep(page, evStep(HP, 1, -1));
    expectState(
      {
        once: { cell: once.cells['0:0'], left: once.left[0], total: once.totals[0] },
        twice: twice.cells['0:0'],
        shifted: {
          add: shifted.cells['0:1'].add,
          left: shifted.left[0],
          hpPlus: [0, 1].map((slot) => shifted.cells['0:' + slot].plus),
        },
        takenBack: { add: takenBack.cells['0:1'].add, left: takenBack.left[0] },
      },
      {
        once: { cell: { now: '250', add: '+1', minus: true, plus: true }, left: 4, total: '251 / 510' },
        twice: { now: '250', add: '+2', minus: true, plus: false },
        shifted: { add: '+3', left: 0, hpPlus: [false, false] },
        takenBack: { add: '+2', left: 1 },
      },
      'giving HP EVs'
    );
  },
};
