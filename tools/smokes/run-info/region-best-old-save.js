// An old save with no Region Best field at all (#91-2, regionbest('old')) shows "No record yet", like a cleared one.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { openSeededRunInfo } = require('../lib/run-info.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const info = await openSeededRunInfo(page, 'full', 'old');
    expectState({ best: info.rows.Best }, { best: 'No record yet' }, 'Region best on an old save');
  },
};
