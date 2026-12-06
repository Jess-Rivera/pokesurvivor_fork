// Cards Taken with no team cards yet (#83): its 448 px box holds the note "No cards yet." and no rows.
'use strict';
const { MENU, openMenuRun } = require('../lib/pause-menu.js');
const { readCardsTaken } = require('../lib/pause-detail.js');
const { expectState } = require('../lib/expect.js');

const BOX_HEIGHT_PX = 448; // the Cards Taken box on the 975 px detail panel (#233)

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    const taken = await readCardsTaken(page);
    expectState(
      { height: taken.height, rows: taken.shown, emptyNote: taken.emptyNote },
      { height: BOX_HEIGHT_PX, rows: [], emptyNote: 'No cards yet.' },
      'Cards Taken on a fresh run'
    );
  },
};
