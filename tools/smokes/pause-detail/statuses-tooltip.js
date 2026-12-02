// Hovering Statuses in the Run Stats box (#91-3, runinfo('full')) lists the kinds the shown Pokemon inflicted with
// their counts ("Burn 12, Sleep 3"), in the page's tooltip layer and passing the shared tooltip checks.
'use strict';
const { MENU, openMenuRun, reopenPauseMenu } = require('../lib/pause-menu.js');
const { hoverTooltip, tooltipProblems } = require('../../smoke-tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await page.evaluate(() => G.Debug.runinfo('full'));
    await reopenPauseMenu(page);
    const statusesIndex = await page.evaluate(() =>
      [...document.querySelectorAll('.pm-stats-row')].findIndex((row) => row.textContent.includes('Statuses'))
    );
    const tip = await hoverTooltip(page, '.pm-stats-row', { index: statusesIndex });
    const line = tip ? tip.lines.join(' | ') : '';
    expectState(
      { name: tip && tip.name, listsKinds: /^\w+ \d+(, \w+ \d+)*$/.test(line), problems: tooltipProblems(tip) },
      { name: 'Statuses', listsKinds: true, problems: [] },
      'the Statuses tooltip (' + line + ')'
    );
  },
};
