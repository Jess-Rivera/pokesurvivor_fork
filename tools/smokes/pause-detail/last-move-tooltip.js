// The move list's last move has its tooltip on top (Jess, 2026-11-12: every hover tooltip is the topmost layer): it
// reaches over the panels around it yet is not covered, opens on top of its own row like every tooltip and passes the
// shared tooltip checks (#102).
'use strict';
const { MENU, openMenuRun, reopenPauseMenu, giveAllMoveClasses } = require('../lib/pause-menu.js');
const { hoverTooltip, tooltipProblems } = require('../../smoke-tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await giveAllMoveClasses(page);
    await reopenPauseMenu(page);
    const lastIndex = await page.evaluate(() => document.querySelectorAll('.pm-move').length - 1);
    const tip = await hoverTooltip(page, '.pm-move', { index: lastIndex });
    expectState(
      { name: tip && tip.name, problems: tooltipProblems(tip) },
      { name: 'Growl', problems: [] },
      "the last move's tooltip"
    );
  },
};
