// A move flag earned in a run (#139 8c part 4, F12, F13): Tangela learns Ancient Power in a run that is then quit;
// the save holds the Tangrowth flag, and back at the menu the toast reads "Tangela is ready to evolve!".
'use strict';
const { DEX, recordToasts, readToasts } = require('../lib/evolve.js');
const { setTeam } = require('../lib/team-menu.js');
const { waitUntil, pollUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');
const { pressEndRunButton } = require('../lib/end-run.js');

const TANGROWTH_DEX = 465;

module.exports = {
  async run(page) {
    const [tangela] = await setTeam(page, [DEX.tangela]);
    await page.evaluate(() => G.Game.startRun());
    await waitUntil(page, () => G.Game.player && G.Game.state === 'playing');
    await page.evaluate(() => {
      window.__evoReady = false;
      G.SimBus.on('evo:ready', () => (window.__evoReady = true)); // the run's frame step met the flag
      G.Game.player.addMove('ancient-power', true);
    });
    await waitUntil(page, () => window.__evoReady);
    await recordToasts(page);
    await page.evaluate(() => G.Game.quit());
    await waitUntil(page, () => G.EndRun.isOpen());
    await pressEndRunButton(page, 'home'); // a quit has no EVs: Return Home (#103)
    const toasts = await pollUntil(
      page,
      () => readToasts(page),
      (list) => list.includes('Tangela is ready to evolve!'),
      'the ready toast'
    );
    expectState(
      {
        flagged: await page.evaluate(
          ([uid, flag]) => (G.Copies.get(G.DB.save, uid).evoFlags || []).includes(flag),
          [tangela, TANGROWTH_DEX]
        ),
        toasted: toasts.includes('Tangela is ready to evolve!'),
      },
      { flagged: true, toasted: true },
      'after the quit'
    );
  },
};
