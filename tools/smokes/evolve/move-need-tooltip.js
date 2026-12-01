// A move-flag evolution (#139 8c part 4, F12): Tangela's greyed Evolve tooltip names Tangrowth and Ancient Power in
// its moveset.
'use strict';
const { DEX, selectSlot } = require('../lib/evolve.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { hoverTooltip } = require('../../smoke-tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const [tangela] = await setTeam(page, [DEX.tangela]);
    await openTeamMenu(page);
    await selectSlot(page, 0, tangela);
    const tip = await hoverTooltip(page, '[data-action="evolve"]');
    const text = tip ? tip.text : '';
    expectState(
      { text, namesNeed: /Tangrowth/.test(text) && /Ancient Power in its moveset/.test(text) },
      { text, namesNeed: true },
      "Tangela's greyed Evolve tooltip"
    );
  },
};
