// Run Info on a full run (#91-2, runinfo('full')): Biggest hit names its move and its 2,450 damage, every status kind
// has a row, and Most faints (the lead) and Time fainted show.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { openSeededRunInfo, readLead } = require('../lib/run-info.js');
const { expectState } = require('../lib/expect.js');

const STATUS_KINDS = ['Burn', 'Poison', 'Toxic', 'Paralysis', 'Sleep', 'Freeze', 'Confusion', 'Trap', 'Daze', 'Drowsy'];
const SEEDED_BIGGEST_HIT = '2,450';

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const info = await openSeededRunInfo(page, 'full');
    const lead = await readLead(page);
    const biggestHit = info.rows['Biggest hit'] || '';
    expectState(
      {
        biggestHit: biggestHit.includes(lead.move) && biggestHit.endsWith(SEEDED_BIGGEST_HIT),
        missingKinds: STATUS_KINDS.filter((kind) => !(kind in info.rows)),
        mostFaintsIsLead: (info.rows['Most faints'] || '').startsWith(lead.name),
        timeFainted: 'Time fainted' in info.rows,
      },
      { biggestHit: true, missingKinds: [], mostFaintsIsLead: true, timeFainted: true },
      'Run Info, full (Biggest hit: ' + biggestHit + ')'
    );
  },
};
