// A new bond (#222): pick one Pokemon, change to the other, pick two moves, press the first pick again (it clears),
// Back (the pick clears, then the team step), pick again by keys, and Bond. The team spends one bond, and only then.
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
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const START = [
  [1, 1, 1],
  [1, 1],
];
const view = (step, chosen, picked) => ({ open: true, step, chosen, picked, bonds: 1, sizes: START });

module.exports = {
  async run(page) {
    await startBondRun(page, { slots: START });
    await winGym(page);
    await waitForBondScreen(page);
    expectState(await readBond(page), view(1, null, null), 'the screen as it opens');
    await clickItem(page, 'row-1');
    expectState(await readBond(page), view(2, 1, null), 'after picking Charmander');
    await clickItem(page, 'row-0');
    expectState(await readBond(page), view(2, 0, null), 'after changing to Squirtle');
    await clickItem(page, 'slot-0');
    expectState(await readBond(page), view(2, 0, 'slot-0'), 'after the first move');
    await clickItem(page, 'slot-0');
    expectState(await readBond(page), view(2, 0, null), 'after pressing the first move again');
    await clickItem(page, 'slot-0');
    await clickItem(page, 'slot-2');
    await answerBond(page, false);
    expectState(await readBond(page), view(2, 0, 'slot-0'), 'after Cancel');
    await clickItem(page, 'back');
    expectState(await readBond(page), view(2, 0, null), 'after the first Back');
    await tapKey(page, 'Escape');
    expectState(await readBond(page), view(1, null, null), 'after Esc');
    for (const key of ['1', 'i', 'j']) await tapKey(page, key);
    await answerBond(page, true);
    await waitForRun(page);
    const after = await readBond(page);
    expectState(
      { bonds: after.bonds, sizes: after.sizes },
      {
        bonds: 0,
        sizes: [
          [2, 1],
          [1, 1],
        ],
      },
      'after Bond'
    );
  },
};
