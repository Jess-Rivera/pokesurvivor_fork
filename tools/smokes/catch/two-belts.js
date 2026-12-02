// Catch screen (#137): with two belts bought and 8 balls, belt 1 holds six, belt 2 the other two, and only belt 3 is
// locked.
'use strict';
const { openBulbasaurCatch, readCatchScreen, pokeBelt } = require('../lib/catch.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openBulbasaurCatch(page, { belt: pokeBelt(12, 8) });
    const screen = await readCatchScreen(page);
    expectState(
      { ballsOnBelt: screen.ballsOnBelt, lockedBelts: screen.lockedBelts },
      { ballsOnBelt: [6, 2, 0], lockedBelts: 1 },
      'the belts'
    );
  },
};
