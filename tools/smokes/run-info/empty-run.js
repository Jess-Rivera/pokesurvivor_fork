// Run Info on a fresh run (#91-2, map 91c): headed by the run name, every section in the 91c order, Faints 0 with its
// two lines hidden, Statuses inflicted "None yet", and with no Region Best "No record yet" and no Next or Pace.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { openSeededRunInfo } = require('../lib/run-info.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const info = await openSeededRunInfo(page, 'empty', 'clear');
    expectState(
      {
        titleEndsInRun: /RUN$/.test(info.title),
        sections: info.sections,
        faints: info.rows.Faints,
        faintLines: ['Most faints', 'Time fainted'].filter((label) => label in info.rows),
        statusesNoneYet: 'None yet' in info.rows,
        best: info.rows.Best,
        nextOrPace: ['Next', 'Pace'].filter((label) => label in info.rows),
      },
      {
        titleEndsInRun: true,
        sections: ['Progress', 'Combat', 'Faints', 'Statuses inflicted', 'Loot', 'EVs earned', 'Region best'],
        faints: '0',
        faintLines: [],
        statusesNoneYet: true,
        best: 'No record yet',
        nextOrPace: [],
      },
      'Run Info, empty'
    );
  },
};
