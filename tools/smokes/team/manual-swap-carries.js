// A manual swap (entity model slice 2): slot 2 takes the field as G.Game.player; kills, bosses, coins, XP, level,
// unspent links, position and aim carry; the incoming member gets 0.5 s i-frames; the swap lock is 5 s (the HUD reads
// 5 / 5); the dodge charges are the same object, not refilled.
'use strict';
const { startTeamRun } = require('../lib/team.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await startTeamRun(page);
    const swapped = await page.evaluate(() => {
      const before = G.Game.player;
      Object.assign(before, { kills: 37, bosses: 2, coins: 123, xp: 5, bonds: 2, aim: 1.25 });
      before.dodges.cd[0] = 3;
      before.dodges.cd[1] = 2.5;
      const dodges = before.dodges;
      const accepted = G.Game.swap(1);
      const after = G.Game.player; // read in the same tick: no frame has run since the swap
      const result = {
        accepted,
        slot: after.teamSlot,
        playerIsActive: after === G.Game.roster[G.Game.activeIndex],
        carried: { kills: after.kills, bosses: after.bosses, coins: after.coins, xp: after.xp, bonds: after.bonds },
        sameLevel: after.level === before.level,
        samePlace: after.x === before.x && after.y === before.y && after.aim === 1.25,
        iFrames: after.invuln,
        lock: [G.Game.swapCooldown, G.Game.swapMax],
        dodges: { sameObject: after.dodges === dodges, cd: [after.dodges.cd[0], after.dodges.cd[1]] },
      };
      after.bonds = 0; // nothing offers the bond screen on the next frame
      return result;
    });
    expectState(
      swapped,
      {
        accepted: true,
        slot: 1,
        playerIsActive: true,
        carried: { kills: 37, bosses: 2, coins: 123, xp: 5, bonds: 2 },
        sameLevel: true,
        samePlace: true,
        iFrames: 0.5,
        lock: [5, 5],
        dodges: { sameObject: true, cd: [3, 2.5] },
      },
      'the manual swap to slot 2'
    );
  },
};
