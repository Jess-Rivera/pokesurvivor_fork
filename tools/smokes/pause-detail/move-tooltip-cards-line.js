// A move's tooltip on the detail panel carries a "Cards:" line with every change the team cards make to it (#83): with
// the seeded cards, each of the shown Pokemon's three moves is changed, and each tooltip shows all its changes.
'use strict';
const { MENU, openMenuRun, reopenPauseMenu, giveAllMoveClasses, seedTeamCards } = require('../lib/pause-menu.js');
const { readCardsTaken } = require('../lib/pause-detail.js');
const { hoverTooltip } = require('../../smoke-tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await giveAllMoveClasses(page);
    await seedTeamCards(page);
    await reopenPauseMenu(page);
    const { changedMoves } = await readCardsTaken(page);
    const shown = [];
    for (const move of changedMoves) {
      const tip = await hoverTooltip(page, '.pm-move[data-move="' + move.id + '"]', { lapse: false });
      const cardsLine = ((tip && tip.lines) || []).find((line) => line.startsWith('Cards: ')) || '';
      shown.push({ id: move.id, missing: move.texts.filter((text) => !cardsLine.includes(text)) });
    }
    expectState(
      shown,
      ['water-gun', 'tackle', 'growl'].map((id) => ({ id, missing: [] })),
      'each changed move, the changes its Cards line is missing'
    );
  },
};
