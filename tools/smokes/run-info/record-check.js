// The end-of-run Region Best compare (#91-2, G.Game.regionRecord through G.Debug.recordcheck) on a seeded run with no
// record: a dry check calls it a new best and writes nothing; a written check makes this run (3 gyms) the record, and
// Run Info then shows it as Best with "New best pace".
'use strict';
const { MENU, reopenPauseMenu } = require('../lib/pause-menu.js');
const { openSeededRunInfo, readRunInfo } = require('../lib/run-info.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openSeededRunInfo(page, 'full', 'clear');
    const dry = await page.evaluate(() => {
      const result = G.Debug.recordcheck();
      return { better: result.better, written: result.written, best: G.Game.regionBest };
    });
    const written = await page.evaluate(() => {
      const result = G.Debug.recordcheck('write');
      return { written: result.written, gyms: G.Game.regionBest && G.Game.regionBest.gyms };
    });
    await reopenPauseMenu(page);
    const info = await readRunInfo(page);
    expectState(
      {
        dry,
        written,
        shown: { best: /^Loop 1, Gym 3 cleared, lasted /.test(info.rows.Best), pace: info.rows.Pace },
      },
      {
        dry: { better: true, written: false, best: null },
        written: { written: true, gyms: 3 },
        shown: { best: true, pace: 'New best pace' },
      },
      'the record check (Best: ' + info.rows.Best + ')'
    );
  },
};
