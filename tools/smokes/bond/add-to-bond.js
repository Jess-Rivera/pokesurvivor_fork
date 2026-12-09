// Adding a move to a bond (#222), with only one Pokemon that can bond: the screen still starts on the team step. One
// pick asks; the ask opens on Cancel (Enter loses nothing); Bond makes the bond of three.
'use strict';
const {
  startBondRun,
  winGym,
  waitForBondScreen,
  waitForRun,
  clickItem,
  answerBond,
  readBond,
} = require('../lib/bond.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await startBondRun(page, { slots: [[2, 1], [1]] });
    await winGym(page);
    await waitForBondScreen(page);
    expectState((await readBond(page)).step, 1, 'the step it opens on with one Pokemon that can bond');
    await tapKey(page, '1');
    await tapKey(page, 'j');
    await waitUntil(page, () => G.UI.isOpen('scr-ask'));
    await tapKey(page, 'Enter'); // shows the focus, if the mouse was in use, else presses it
    if (await page.evaluate(() => G.UI.isOpen('scr-ask'))) await tapKey(page, 'Enter');
    const cancelled = await readBond(page);
    expectState([cancelled.step, cancelled.bonds], [2, 1], 'after Enter on the ask, which opens on Cancel');
    await clickItem(page, 'slot-1');
    await answerBond(page, true);
    await waitForRun(page);
    const after = await readBond(page);
    expectState({ bonds: after.bonds, sizes: after.sizes }, { bonds: 0, sizes: [[3], [1]] }, 'after Bond');
  },
};
