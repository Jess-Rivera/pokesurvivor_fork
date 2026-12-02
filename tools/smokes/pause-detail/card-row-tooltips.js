// Hovering a Cards Taken row shows its real number (#83): Gate (Growl makes it apply) reads "Stat stage Gate 6.0 s to
// ...", Bench Regeneration (a team of three) reads "Benched Pokemon regain ...", each the row's takenBy tooltip, in
// the page's tooltip layer and passing the shared tooltip checks.
'use strict';
const { MENU, openMenuRun, reopenPauseMenu, giveAllMoveClasses, seedTeamCards } = require('../lib/pause-menu.js');
const { readCardsTaken } = require('../lib/pause-detail.js');
const { hoverTooltip, tooltipProblems } = require('../../smoke-tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

const TIP_START = Object.freeze({ gate: /^Stat stage Gate 6\.0 s to \d/, regen: /^Benched Pokemon regain / });

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await giveAllMoveClasses(page);
    await seedTeamCards(page);
    await reopenPauseMenu(page);
    const { tips } = await readCardsTaken(page);
    const shown = {},
      expected = {};
    for (const id of Object.keys(TIP_START)) {
      const tip = await hoverTooltip(page, '.pm-card-row[data-card="' + id + '"]');
      const line = tip ? tip.lines.join(' | ') : '';
      shown[id] = { line, startsRight: TIP_START[id].test(line), problems: tooltipProblems(tip) };
      expected[id] = { line: tips[id], startsRight: true, problems: [] };
    }
    expectState(shown, expected, 'the Gate and Bench Regeneration tooltips');
  },
};
