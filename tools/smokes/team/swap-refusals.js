// Swap refusals (entity model slice 2): no swap to the slot already on the field, to a fainted member, while in the
// air (Fly), or while trapped; a refusal leaves the field and the lock alone.
'use strict';
const { startTeamRun, readTeam } = require('../lib/team.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await startTeamRun(page);
    const refusals = await page.evaluate(() => {
      const roster = G.Game.roster,
        player = G.Game.player;
      const result = { sameSlot: G.Game.swap(G.Game.activeIndex) };
      roster[1].dead = true;
      result.fainted = G.Game.swap(1);
      roster[1].dead = false;
      player.flyT = 1;
      result.flying = G.Game.swap(1);
      player.flyT = 0;
      result.trapApplied = G.Status.apply(player, 'trap') === 'ok' && G.Status.swapLocked(player);
      result.trapped = G.Game.swap(1);
      G.Status.clear(player);
      return result;
    });
    const team = await readTeam(page);
    expectState(
      { ...refusals, index: team.index, lock: team.lock },
      { sameSlot: false, fainted: false, flying: false, trapApplied: true, trapped: false, index: 0, lock: 0 },
      'the refused swaps'
    );
  },
};
