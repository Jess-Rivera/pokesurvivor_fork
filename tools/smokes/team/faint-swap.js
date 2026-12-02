// A faint swap (entity model slice 2): when slot 3 faints on the field, the LOWEST living slot (1) comes in, not the
// next one; the swap lock clears; the incoming member gets i-frames; unspent links and run progress carry; slot 3
// stays fainted and the run goes on.
'use strict';
const { startTeamRun, readTeamWhen, iFramesFromRule, faintPlayer } = require('../lib/team.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await startTeamRun(page);
    await page.evaluate(() => {
      G.Game.swap(2);
      for (const member of G.Game.roster) member.bondOptions = () => null; // keep the bond screen shut with a link held
      Object.assign(G.Game.player, { bonds: 1, kills: 50 });
    });
    const team = await readTeamWhen(
      page,
      () => G.Game.roster[G.Game.activeIndex].teamSlot !== 2,
      () => faintPlayer(page)
    );
    const carried = await page.evaluate(() => ({ bonds: G.Game.player.bonds, kills: G.Game.player.kills }));
    expectState(
      {
        slot: team.slot,
        playerIsActive: team.playerIsActive,
        lock: team.lock,
        hasIFrames: iFramesFromRule(team),
        carried,
        alive: team.alive,
        state: team.state,
      },
      {
        slot: 0,
        playerIsActive: true,
        lock: 0,
        hasIFrames: true,
        carried: { bonds: 1, kills: 50 },
        alive: [true, true, false],
        state: 'playing',
      },
      'after slot 3 faints (i-frames ' +
        team.iFrames +
        ' of ' +
        team.swapIFrameRule +
        ', ' +
        team.gameSecondsSince +
        ' s on)'
    );
  },
};
