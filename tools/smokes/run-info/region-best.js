// Run Info's Region best against a record (#91-2): the seeded run has 3 gyms by 14:20 and is past 20:00; the record
// cleared Gym 4 at 16:40 and lasted 25:00, so Best reads it, Next is its Gym 4 time, and Pace says behind, in red.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { openSeededRunInfo } = require('../lib/run-info.js');
const { expectState } = require('../lib/expect.js');

const RECORD = Object.freeze({ loop: 1, gyms: 4, time: 1500, splits: [250, 500, 800, 1000] });

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const info = await openSeededRunInfo(page, 'full', RECORD);
    expectState(
      {
        best: info.rows.Best,
        next: info.rows.Next,
        paceBehind: /^You're behind by /.test(info.rows.Pace || ''),
        paceRed: (info.tones.Pace || '').includes('is-behind'),
      },
      {
        best: 'Loop 1, Gym 4 cleared, lasted 25:00',
        next: 'Loop 1, Gym 4 (best got there at 16:40)',
        paceBehind: true,
        paceRed: true,
      },
      'Region best (Pace: ' + info.rows.Pace + ')'
    );
  },
};
