// Gym fight, Misty (gym 2), a G.GymLeader (Player entity) that authors no enrage: the gate opens this gym, the leader casts at you,
// your own moves hurt it, and the first hit engages it.
'use strict';
const { openGym, enterArena, expectFightEngages } = require('../lib/gym.js');

module.exports = {
  async run(page) {
    await openGym(page, 2, { leader: 'Misty', badge: 'Cascade Badge' });
    await enterArena(page, 26);
    await expectFightEngages(page, { isPlayerEntity: true, enrages: false });
  },
};
