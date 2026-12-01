// Bench poison (entity model slice 2): poison faints a benched member at 1 HP with the "fainted on the bench" toast,
// and the member on the field is untouched.
'use strict';
const { startTeamRun, readTeam } = require('../lib/team.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const POISON_FAINT_LIMIT_MS = 8000; // the first poison tick lands within this

module.exports = {
  async run(page) {
    await startTeamRun(page);
    const applied = await page.evaluate(() => {
      G.Game.swap(1);
      G.Game.player.hurt = () => {}; // the member on the field stays out of it
      window.__toasts = [];
      const toast = G.UI.toast;
      G.UI.toast = function (message) {
        window.__toasts.push(String(message));
        return toast.apply(this, arguments);
      };
      const bench = G.Game.roster[0];
      bench.hp = 1;
      return G.Status.applyDot(bench, 'poison', 1, 1);
    });
    await waitUntil(page, () => G.Game.roster[0].dead, null, POISON_FAINT_LIMIT_MS);
    const toastShown = await page.evaluate(() => window.__toasts.some((text) => /fainted on the bench/.test(text)));
    const team = await readTeam(page);
    expectState(
      { applied, toastShown, slot: team.slot, playerIsActive: team.playerIsActive, state: team.state },
      { applied: 'ok', toastShown: true, slot: 1, playerIsActive: true, state: 'playing' },
      'bench poison'
    );
  },
};
