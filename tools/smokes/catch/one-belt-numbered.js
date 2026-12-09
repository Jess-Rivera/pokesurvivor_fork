// Catch screen (#136b, #137): with one belt bought, belt 1 holds every ball and shows the keys 1 to 6; belts 2 and 3
// are locked.
'use strict';
const { openBulbasaurCatch, readCatchScreen } = require('../lib/catch.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openBulbasaurCatch(page);
    const screen = await readCatchScreen(page);
    expectState(
      { ballsOnBelt: screen.ballsOnBelt, lockedBelts: screen.lockedBelts, keysOnBelt: screen.keysOnBelt },
      { ballsOnBelt: [6, 0, 0], lockedBelts: 2, keysOnBelt: [6, 0, 0] },
      'the belts'
    );
  },
};
