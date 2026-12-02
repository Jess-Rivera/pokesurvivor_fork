// Re-Do (entity model slice 2): when the last member standing (slot 2) faints with a Re-Do held, the whole team comes
// back at full HP, resuming on the last to faint (slot 2), not slot 1, with the lock cleared, i-frames and run progress
// kept. Re-Do is spent: the next wipe ends the run.
'use strict';
const { startTeamRun, readTeamWhen, faintPlayer } = require('../lib/team.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const IFRAMES_LEAST = 0.4; // read in the revive's first frame

module.exports = {
  async run(page) {
    await startTeamRun(page);
    await page.evaluate(() => {
      G.Game.swap(1);
      G.Game.roster[0].dead = true;
      G.Game.roster[2].dead = true;
      G.Game.player.runItems.push('redo');
      G.Game.player.kills = 60;
    });
    const team = await readTeamWhen(
      page,
      () => G.Game.roster.every((member) => !member.dead),
      () => faintPlayer(page)
    );
    const revived = await page.evaluate(() => ({
      fullHp: G.Game.roster.every((member) => member.hp === member.maxHp),
      kills: G.Game.player.kills,
    }));
    await page.evaluate(() => {
      for (const member of G.Game.roster) {
        member.invuln = 0;
        member.hurt(1e9, null, true);
      }
    });
    await waitUntil(page, () => G.Game.state === 'over');
    expectState(
      {
        revived,
        slot: team.slot,
        playerIsActive: team.playerIsActive,
        lock: team.lock,
        hasIFrames: team.iFrames >= IFRAMES_LEAST,
      },
      { revived: { fullHp: true, kills: 60 }, slot: 1, playerIsActive: true, lock: 0, hasIFrames: true },
      'after Re-Do, the second wipe ended the run (i-frames ' + team.iFrames.toFixed(2) + ')'
    );
  },
};
