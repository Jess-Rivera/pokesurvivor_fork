// Run start with a team of three (entity model slice 2): members in slots 1 to 3, slot 1 leads with the swap lock at
// 0, G.Game.player is roster[activeIndex], and stages, cards, run items, dodges and berries are one shared object.
'use strict';
const { startTeamRun, readTeam } = require('../lib/team.js');
const { expectState } = require('../lib/expect.js');

const SHARED_STORES = ['stgTeam', 'teamCards', 'runItems', 'dodges', 'berries'];

module.exports = {
  async run(page) {
    await startTeamRun(page);
    const roster = await page.evaluate((stores) => {
      const members = G.Game.roster;
      return {
        slots: members.map((member) => member.teamSlot),
        notShared: stores.filter((key) => !members.every((member) => member[key] && member[key] === members[0][key])),
      };
    }, SHARED_STORES);
    const team = await readTeam(page);
    expectState(
      { ...roster, index: team.index, playerIsActive: team.playerIsActive, lock: team.lock },
      { slots: [0, 1, 2], notShared: [], index: 0, playerIsActive: true, lock: 0 },
      'the team at the start'
    );
  },
};
