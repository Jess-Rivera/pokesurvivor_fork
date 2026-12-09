// Cards Taken lists the cards that touch the shown Pokemon (#83): exactly G.TeamCards.takenBy's rows with their pick
// counts, Vitamins by the vitamin's name (Protein x2), no row overflowing its column (long names wrap), in the same
// 448 px box.
'use strict';
const { MENU, openMenuRun, reopenPauseMenu, giveAllMoveClasses, seedTeamCards } = require('../lib/pause-menu.js');
const { readCardsTaken } = require('../lib/pause-detail.js');
const { expectState } = require('../lib/expect.js');

const BOX_HEIGHT_PX = 448; // the Cards Taken box on the 975 px detail panel (#233)

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await giveAllMoveClasses(page);
    await seedTeamCards(page);
    await reopenPauseMenu(page);
    const taken = await readCardsTaken(page);
    expectState(
      {
        rows: taken.shown,
        protein: taken.shown.includes('vitamins:atk Protein x2'),
        overflow: taken.overflow,
        height: taken.height,
      },
      { rows: taken.expected, protein: true, overflow: false, height: BOX_HEIGHT_PX },
      'Cards Taken with cards'
    );
  },
};
