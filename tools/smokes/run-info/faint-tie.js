// Run Info's Most faints on a tie (#91-2, runinfo('tie'): two Pokemon with the same faints) names the lower team slot.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { openSeededRunInfo, readLead } = require('../lib/run-info.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const info = await openSeededRunInfo(page, 'tie');
    const lead = await readLead(page);
    expectState(
      { mostFaintsIsLead: (info.rows['Most faints'] || '').startsWith(lead.name) },
      { mostFaintsIsLead: true },
      'Most faints on a tie (' + info.rows['Most faints'] + ')'
    );
  },
};
