// Holding + on the EV screen repeats (#104) until the stat runs out: held on slot 0's Attack, it gives all 3 Attack
// EVs left and no more.
'use strict';
const { pollUntil, waitFrames } = require('../lib/setup.js');
const { MENU } = require('../lib/pause-menu.js');
const { openEvScreen, readEvScreen, evStep } = require('../lib/ev-screen.js');
const { expectState } = require('../lib/expect.js');

const ATTACK = 1;
const ATTACK_ROW = 1; // the Attack row in the hex order

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openEvScreen(page);
    await page.hover(evStep(ATTACK, 0, 1));
    await page.mouse.down();
    await pollUntil(
      page,
      () => readEvScreen(page),
      (screen) => screen.left[ATTACK_ROW] === 0,
      'Attack to run out'
    );
    await page.mouse.up();
    await waitFrames(page, MENU.settledFrames);
    const screen = await readEvScreen(page);
    expectState(
      { add: screen.cells[ATTACK + ':0'].add, left: screen.left[ATTACK_ROW] },
      { add: '+3', left: 0 },
      'holding Attack +'
    );
  },
};
